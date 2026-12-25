"""Records every clip the app can say, with the Kokoro voice model (Apache 2.0).

  node tools/voice/corpus.mjs 6000 > clips.json
  python3 tools/voice/record.py clips.json MODEL_DIR

MODEL_DIR holds kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx releases.
Needs: kokoro-onnx, onnx, numpy and ffmpeg. Clips already in voice/ are kept, so only new lines are recorded.
"""
import json
import multiprocessing as mp
import os
import re
import subprocess
import sys
import time

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'voice')
VOICE, SPEED, RATE, HOP = 'af_heart', 0.9, 24000, 600
DURATIONS = '/encoder/Clip_output_0'  # how many frames each sound lasts, already worked out inside the model

# Names and words the pronunciation rules get wrong.
SAY = {
    'hooray': 'hʊɹˈeɪ', 'inky': 'ˈɪŋki', 'lilo': 'lˈiːloʊ', 'moana': 'moʊˈɑːnə', 'heihei': 'hˈeɪheɪ', 'remy': 'ɹˈɛmi', 'bluey': 'blˈuːi',
    'mirabel': 'mˌɪɹəbˈɛl', 'mulan': 'muːlˈɑːn', 'mushu': 'mˈuːʃuː', 'wilde': 'wˈaɪld', 'pua': 'pˈuːə', 'ava': 'ˈeɪvə', 'ariel': 'ˈɛɹiəl',
    'rapunzel': 'ɹəpˈʌnzəl', 'encanto': 'ɛnkˈɑːntoʊ', 'pascal': 'pæskˈæl', 'monster': 'mˈɑːnstɚ', 'monsters': 'mˈɑːnstɚz', 'wazowski': 'wəzˈaʊski',
    'squarepants': 'skwˈɛɹpænts', 'spongebob': 'spˈʌndʒbɑːb', 'abu': 'ˈɑːbuː', 'baloo': 'bəlˈuː', 'ful': 'fˈʊl', 'live': 'lˈɪv', 'lives': 'lˈɪvz',
}
PAST_READ = re.compile(r'(\w+ read every label\.$|they read a book)', re.I)

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def words(n):
    if n == 1000:
        return 'one thousand'
    if n >= 100:
        return ONES[n // 100] + ' hundred' + (' ' + words(n % 100) if n % 100 else '')
    return ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')


def spell_numbers(t):
    return re.sub(r'\d+', lambda m: words(int(m[0])), t)


def plan(clip):
    """What to say, and which part of it to keep: (text, words to drop at the start, words to drop at the end)."""
    key, text = clip['key'], clip['text']
    if key.startswith('#'):
        n = words(int(text))
        return (f'The answer is {n}.', 3, 0) if key.endswith('.') else (f'What is {n} plus two?', 2, 2)
    text = spell_numbers(text)
    if '|' not in key:
        # The model mumbles a letter or word on its own, so say it at the end of a sentence and cut it out.
        if len(text.split()) <= 3 and len(text) < 26 and text[-1] in '.,':
            t = 'I want to hear you say, ' + text
            return (t + ' then stop.', ',', 2) if text[-1] == ',' else (t, ',', 0)
        return text, 0, 0
    before, after = key.startswith('|'), key.endswith('|')
    t = ('thirty' + ('' if text.startswith(',') else ' ') if before else '') + text + (' forty.' if after else '')
    return t, int(before), int(after)


def work(args):
    clips, model_dir, files, who = args
    import onnxruntime as ort
    from kokoro_onnx.tokenizer import Tokenizer
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    model = ort.InferenceSession(os.path.join(model_dir, 'with-durations.onnx'), opts, providers=['CPUExecutionProvider'])
    voice, tok = np.load(os.path.join(model_dir, 'voices-v1.0.bin'))[VOICE], Tokenizer()
    plain = {w: tok.phonemize(w, 'en-us') for w in SAY}
    loose = {w: re.compile(r'(?<![^\s,])[ˈˌ]?' + '[ˈˌ]?'.join(re.escape(c) for c in re.sub('[ˈˌ]', '', p)) + r'(?=$|[\s,.!?]|z\b|s\b)') for w, p in plain.items()}
    done = 0
    for clip in clips:
        path = os.path.join(OUT, files[clip['key']] + '.mp3')
        if os.path.exists(path):
            continue
        text, head, tail = plan(clip)
        ph = tok.phonemize(text, 'en-us')
        for w, say in SAY.items():
            if re.search(rf'\b{w}\b', text, re.I):
                ph = loose[w].sub(say, ph)
        if PAST_READ.search(text):
            ph = ph.replace('ɹˈiːd', 'ɹˈɛd')
        ph = ''.join(c for c in ph if c in tok.vocab)
        ids = tok.tokenize(ph)
        assert len(ids) == len(ph), text
        audio, frames = model.run(None, {'tokens': [[0, *ids, 0]], 'style': voice[len(ids)], 'speed': np.array([SPEED], np.float32)})
        ends = np.cumsum(frames[0]) * HOP
        lo, hi = 0, len(audio)
        gaps = [i for i, c in enumerate(ph) if c == ' ' or (c == ',' and i + 1 < len(ph) and ph[i + 1] != ' ')]
        if head:  # start at the space before the part to keep
            i = ph.index(', ') + 1 if head == ',' else gaps[head - 1]
            lo = max(0, int(ends[i]) - (360 if ph[i - 1] == ',' else 120))  # a hard c, k, p or t starts right here
        if tail:
            i = gaps[-tail]
            hi = int((ends[i - 1] + ends[i]) / 2) if ph[i - 1] == ',' else int((ends[i] + ends[i + 1]) / 2)
        a = np.array(audio[lo:hi], np.float32)
        loud = np.flatnonzero(np.abs(a) > 0.006)
        a = a[max(0, loud[0] - 240): loud[-1] + (600 if not tail else 1)]  # keep a breath at the end
        n = min(120, len(a) // 4)
        a[:48] *= np.linspace(0, 1, 48)
        a[-n:] *= np.linspace(1, 0, n)
        a = a / max(1.0, np.abs(a).max() / 0.95)
        tmp = f'{path}.{who}.part'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', tmp], input=a.tobytes(), check=True)
        os.replace(tmp, path)
        done += 1
    return done


def write_list(files):
    """The app reads this list to know which clips exist."""
    names = sorted(n for n in files.values() if os.path.exists(os.path.join(OUT, n + '.mp3')))
    with open(os.path.join(OUT, 'list.txt'), 'w') as f:
        f.write('\n'.join(names) + '\n')
    print(len(names), 'of', len(files), 'clips ready', flush=True)


def main():
    clips, model_dir = json.load(open(sys.argv[1])), sys.argv[2]
    os.makedirs(OUT, exist_ok=True)
    ready = os.path.join(model_dir, 'with-durations.onnx')
    if not os.path.exists(ready):
        import onnx
        m = onnx.load(os.path.join(model_dir, 'kokoro-v1.0.onnx'))
        m.graph.output.append(onnx.helper.make_empty_tensor_value_info(DURATIONS))
        onnx.save(m, ready)
    js = "import {fileOf} from '%s/js/lines.js';let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.stringify(JSON.parse(s).map(fileOf))))" % ROOT
    keys = [c['key'] for c in clips]
    names = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], input=json.dumps(keys), text=True, capture_output=True, check=True).stdout)
    files = dict(zip(keys, names))
    assert len(set(names)) == len(files), 'two clips share a file name'
    todo = [c for c in clips if not os.path.exists(os.path.join(OUT, files[c['key']] + '.mp3'))]
    print(len(clips), 'clips,', len(todo), 'to record', flush=True)
    t, n, step = time.time(), 0, 25
    jobs = [(todo[i:i + step * 10], model_dir, files, i) for i in range(0, len(todo), step * 10)]
    with mp.Pool(max(1, mp.cpu_count())) as pool:
        for d in pool.imap(work, jobs):
            n += d
            print(n, 'done', round(time.time() - t), 's', flush=True)
    write_list(files)


if __name__ == '__main__':
    main()
