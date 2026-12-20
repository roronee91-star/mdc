# 앱 아이콘 만들기: 남색 바탕 + 교회 정면(외관에서 제일 앞에 보이는 모습) 금색 테두리 + 금색 십자가
#  비율은 3D 모델 정면을 그려서 잰 것 (왼쪽 큰 기둥 · 가운데 두 층 유리 · 오른쪽 십자가 탑 · 필로티 아래 1층)
#  실행: python3 tools/make-icons.py  → icons/ 에 저장
from PIL import Image, ImageDraw, ImageFont
# 글씨 '물댄동산': Noto Sans CJK KR Bold (apt install fonts-noto-cjk)
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
S = 2048
GOLD = (232, 200, 130, 255)
def make(maskable):
    im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im)
    for y in range(S):
        t = y / S; d.line([(0, y), (S, y)], fill=(int(15 - t), int(23 + 37 * t), int(42 + 32 * t), 255))
    k = 0.70 if maskable else 0.92              # 안전 영역 (maskable 은 더 작게)
    W, H = 290.0, 317.0                          # 모델 정면 크기(그림 단위)
    sc = S * 0.56 * k / W                        # 아래 글씨 자리만큼 조금 작게·위로
    ox, oy = S / 2 - W * sc / 2, S / 2 - H * sc / 2 - S * 0.055 * k
    P = lambda x, y: (ox + x * sc, oy + y * sc)
    lw = int(S * 0.020 * (k / 0.92) + 0.5); thin = int(lw * 0.55)
    def rect(x0, y0, x1, y1, w=lw, r=0.0):
        d.rounded_rectangle([*P(x0, y0), *P(x1, y1)], radius=r * sc, outline=GOLD, width=w)
    def line(x0, y0, x1, y1, w=lw):
        d.line([P(x0, y0), P(x1, y1)], fill=GOLD, width=w)
    rect(0, 0, 57, 315, r=3)                     # 왼쪽 큰 기둥
    rect(212, 0, 286, 228, r=14)                 # 오른쪽 십자가 탑 (아이콘에선 조금 넓게)
    # (가운데 맨 윗선은 비움 — 사용자 "제일 윗선에 중간은 비워야 돼")
    line(57, 90, 212, 90, thin); line(57, 157, 212, 157, thin)   # 유리 두 층
    for x in (160, 176, 192): line(x, 90, x, 226, thin)          # 앞면 세로 살
    rect(0, 226, 290, 246, r=2)                  # 2층 바닥 띠 (필로티 위)
    rect(147, 246, 280, 315, r=2)                # 1층
    line(134, 246, 134, 315)                     # 필로티 기둥
    line(-14, 315, 304, 315)                     # 땅
    cx, cw = 249.0, 12.0                         # 탑의 금색 십자가 (실제보다 크고 굵게)
    d.rounded_rectangle([*P(cx - cw / 2, 26), *P(cx + cw / 2, 132)], radius=1.5 * sc, fill=GOLD)
    d.rounded_rectangle([*P(cx - 22, 58 - cw / 2), *P(cx + 22, 58 + cw / 2)], radius=1.5 * sc, fill=GOLD)
    # 아래 작게 '물댄동산' (사용자 "아래 작게 물댄동산이라고")
    f = ImageFont.truetype(FONT, int(S * 0.085 * k), index=1)
    txt = '물댄동산'; tb = d.textbbox((0, 0), txt, font=f)
    ty = oy + 315 * sc + S * 0.045 * k
    d.text((S / 2 - (tb[2] + tb[0]) / 2, ty - tb[1]), txt, font=f, fill=GOLD)
    return im
for m, name in [(False, 'icon'), (True, 'icon-maskable')]:
    im = make(m)
    if not m:
        mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.22), fill=255); im.putalpha(mask)
    for sz in (192, 512): im.resize((sz, sz), Image.LANCZOS).save(f'icons/{name}-{sz}.png', optimize=True)
make(False).convert('RGB').resize((180, 180), Image.LANCZOS).save('icons/apple-touch-icon.png', optimize=True)
