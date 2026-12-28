# Складає ./uz/*.png в ../../uzvar.webp. Координати мають збігатися з R у UZ (skin.js)
from PIL import Image
pos = {'Bb': (0, 0), 'Bf': (274, 0), 'tB': (548, 0)}
for i in range(7): pos[f'f{i}'] = (548 + (i % 2) * 144, 204 + (i // 2) * 134)
o = Image.new('RGBA', (836, 740))
for n, p in pos.items():
    m = Image.open(f'./uz/{n}.png').convert('RGBA')
    o.paste(m.resize((130, 130), Image.LANCZOS) if n[0] == 'f' else m, p)
o.save('../../uzvar.webp', quality=86, method=6)
