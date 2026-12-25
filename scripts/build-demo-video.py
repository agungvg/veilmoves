#!/usr/bin/env python3
"""Build docs/demo.mp4: 1080p slides (real screenshots/evidence) + English
TTS (edge-tts) + burned captions. Requires ffmpeg, edge-tts, Pillow, Noto.
edge-tts needs the proxy env on this VM."""
import os, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = '/tmp/vm-video'
W, H = 1920, 1080
BG, FG, MUT, ACC, TEAL, CARD = (13,15,18), (232,230,223), (154,163,173), (240,185,11), (63,185,111), (22,26,32)
FB = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'
FM = '/usr/share/fonts/truetype/noto/NotoSansMono-Regular.ttf'
def font(p, s): return ImageFont.truetype(p, s)

SEGMENTS = [
 dict(title='VeilMoves', sub='Private Moves, Public Memes — Four.meme track',
      lines=['Privacy-aware launch & trading guardrails for AI agents',
             'Intent private until reveal · fairness terms public + capped',
             'BNB Privacy Hackathon · Four.meme ($5,000)'],
      say="Veil Moves. Private moves, public memes. Privacy-aware launch and trading guardrails for AI agents on Four dot meme, BNB Chain. Intent stays private until reveal; fairness terms stay public and capped."),
 dict(title='The problem', sub='Intent leaks one way, insider terms hide the other',
      lines=['Public intent (size/timing) -> copy-traded + sniped',
             'Hidden dev-buy / tax -> insider allocation, unchecked',
             'Agents need both: private intent, public fairness'],
      say="Memecoin launches leak in both directions. The agent's intent, its size and timing, gets copy-traded and sniped. Insider terms like dev buy and tax, which should be public, go unchecked. Veil Moves splits them."),
 dict(title='Guardrails before any network call', sub='Block = zero requests',
      lines=['ALLOW  launch VEIL, dev buy 3%, tax 1%, 0.2 BNB + disclosure duties',
             'BLOCK  dev buy 20% / tax 10% / 2 BNB — caps: 5% / 3% / 0.5 BNB',
             'WARN   unannounced buy 5s after launch — anti-snipe window',
             'Kill switch · daily cap · recipient allowlist'],
      mono=True,
      say="First, guardrails run before any network call. A clean launch is allowed, with mandatory disclosure duties. Twenty percent dev buy, ten percent tax, or two B N B is blocked; caps are five percent, three percent, and half a B N B per move. An unannounced buy inside the anti-snipe window warns. Block means zero requests."),
 dict(title='Salted intent commitments', sub='Publish the hash now, reveal after — not ZK, stated plainly',
      lines=['commitment 3ed847cb…5756fa4  sha256(salt:canonical intent)',
             'verify reveal = true · tampered amount = false',
             'receipt discloses kind+symbol, hides amount/recipient/timing',
             'nullifier: first claim ok, replay blocked'],
      mono=True,
      say="Second, salted intent commitments. Publish the hash of your salted intent before the move, reveal after. Verification passes for the real intent and fails when tampered. The receipt proves kind and symbol while hiding amount, recipient, and timing. A nullifier blocks replay. Hash commitment, not zero knowledge, stated plainly."),
 dict(title='Real Four.meme surface, read-only', sub='Live evidence, 25 Dec 2026 — examples/demo-output.json',
      lines=['BSC chain 56 · block 141,331,004 (fresh demo run)',
             'TokenManager2 0x5c952063…550762b · code present · _launchFee = 0 wei',
             'meme-api ranking -> HTTP 403 Cloudflare (browser session required)',
             'createArg is server-signed -> platform sees metadata pre-launch'],
      mono=True,
      say="This is the real Four dot meme surface, read only. A fresh demo run read B S C block one hundred forty one million, three hundred thirty one thousand and four. Token Manager Two has code and its launch fee is zero wei. The meme API returned HTTP four oh three, Cloudflare gated, and create Arg is server-signed, so the platform sees metadata pre-launch. We disclose that."),
 dict(title='What is private · who sees · how to verify', sub='The track requirement, explicit', shot='mobile',
      lines=['Private: intent size/timing, agent-wallet link, recipient',
             'Public: metadata, tax, dev-buy %, settled trades, reveal',
             'Platform sees metadata · public sees hashes+config · agent: salt',
             'Verify: recompute hash · read TokenManager2 · compare create tx'],
      say="What stays private: intent size and timing, the agent to wallet link, recipient, and salt. What is public: metadata, tax config, the disclosed capped dev buy, and settled trades. The platform sees metadata; snipers see only hashes. Anyone verifies by recomputing the hash, reading Token Manager Two, and comparing disclosed terms against the create transaction."),
 dict(title='Live on BSC testnet', sub='Commitment registry rehearsal · chain 97 · 25 Dec 2026',
      lines=['VeilMovesRegistry 0xFfE8A49d2207c9c52ed701062691A812E818C5E7',
             'deploy 0x4ebec704… · publish 0x468540fa… · block 150,457,460',
             'claimNullifier 0xf64deda7… · markRevealed 0xe78d543e…',
             'entryOf revealed=true · replay claim reverts on-chain'],
      mono=True,
      say="The commitment anchor is live on B S C testnet. The Veil Moves Registry published this demo commitment, claimed its nullifier, and marked the reveal, in one block. A replay claim now reverts on chain. Hashes only: no funds, no token, no mainnet."),
 dict(title='Honest limits + roadmap', sub='No signer exists in this codebase', shot='desktop',
      lines=['Hashes, not ZK · curve sim labeled SIMULATED, never settlement',
             'Human signer does the Four.meme create — agent cannot launch',
             'MCP server: 7 tools for agent stacks · 6/6 tests · tsc clean',
             'Roadmap: browser-session assist -> ZK module -> verify badge'],
      say="Honest limits. Commitments are hashes, not zero knowledge. The curve simulation is labeled simulated, never settlement. No signer exists in this codebase, so a human signs the Four dot meme create. An M C P server gives agent stacks seven tools. Next, browser-session assist and a verification badge. Veil Moves: private moves, public memes. Thank you."),
]

def slide(i, seg):
    img = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 10], fill=ACC)
    d.text((110, 70), seg['title'], font=font(FB, 92 if i == 0 else 72), fill=FG)
    d.text((112, 185 if i == 0 else 165), seg['sub'], font=font(FR, 38), fill=ACC)
    shot = seg.get('shot')
    card_w = 1330 if shot else 1810
    y = 300
    for ln in seg['lines']:
        d.rounded_rectangle([110, y, card_w, y + 92], 16, fill=CARD)
        f = font(FM if seg.get('mono') else FR, 31 if seg.get('mono') else 36)
        while d.textlength(ln, font=f) > card_w - 180 and f.size > 20:
            f = font(FM if seg.get('mono') else FR, f.size - 2)
        d.text((145, y + 26), ln, font=f, fill=FG)
        y += 116
    if shot:
        try:
            im = Image.open(f'{ROOT}/assets/screenshot-{shot}.png').convert('RGB')
            if shot == 'mobile':
                im = im.crop((0, 0, im.width - 14, im.height)).resize((270, 585))
                img.paste(im, (1560, 290))
            else:
                im.thumbnail((500, 585)); img.paste(im, (1380, 290))
        except Exception as e:
            print('shot skip', e)
    cap = textwrap.wrap(seg['say'], 122)
    d.rectangle([0, H - 185, W, H], fill=(0, 0, 0))
    cy = H - 178
    for c in cap[:4]:
        tw = d.textlength(c, font=font(FR, 29))
        d.text(((W - tw) / 2, cy), c, font=font(FR, 29), fill=(255, 255, 255)); cy += 38
    p = f'{OUT}/slide{i}.png'; img.save(p); return p

os.makedirs(OUT, exist_ok=True)
parts = []
for i, seg in enumerate(SEGMENTS):
    img = slide(i, seg)
    mp3 = f'{OUT}/seg{i}.mp3'
    if not os.path.exists(mp3):
        for attempt in range(4):
            r = subprocess.run(['edge-tts', '--proxy', os.environ.get('https_proxy', ''),
                            '--voice', 'en-US-GuyNeural', '--rate=+8%',
                            '--text', seg['say'], '--write-media', mp3])
            if r.returncode == 0 and os.path.getsize(mp3) > 10000: break
            if os.path.exists(mp3): os.remove(mp3)
            print('tts retry', i, attempt, flush=True)
        else: raise SystemExit(f'tts failed seg {i}')
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                'format=duration', '-of', 'csv=p=0', mp3]).strip())
    part = f'{OUT}/part{i}.mp4'
    subprocess.run(['ffmpeg', '-y', '-loop', '1', '-i', img, '-i', mp3,
                    '-c:v', 'libx264', '-tune', 'stillimage', '-pix_fmt', 'yuv420p',
                    '-r', '30', '-c:a', 'aac', '-b:a', '160k', '-t', f'{dur + 0.6:.2f}',
                    '-af', 'apad=pad_dur=0.6', part], check=True, capture_output=True)
    parts.append(part); print(i, seg['title'], f'{dur:.1f}s', flush=True)

with open(f'{OUT}/list.txt', 'w') as f:
    for p in parts: f.write(f"file '{p}'\n")
dest = f'{ROOT}/docs/demo.mp4'
subprocess.run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', f'{OUT}/list.txt',
                '-c', 'copy', dest], check=True, capture_output=True)
print(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
      'format=duration,size', '-show_entries', 'stream=width,height,codec_name',
      '-of', 'default=noprint_wrappers=1', dest]).decode())
