"""Genera la hoja de libreta de fondo (1080x1920) con renglones, margen y grano de papel."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
W, H = 1080, 1920
rng = np.random.default_rng(7)
base = np.array([0xFB, 0xF7, 0xEC], dtype=np.float32)
img = np.ones((H, W, 3), np.float32) * base
# grano fino y manchas suaves
g = rng.normal(0, 1, (H, W)).astype(np.float32)
fino = gaussian_filter(g, 0.6) * 3.2
manchas = gaussian_filter(rng.normal(0, 1, (H // 8, W // 8)), 6)
manchas = np.kron(manchas, np.ones((8, 8)))[:H, :W] * 40
img += (fino + manchas)[..., None] * np.array([1, 0.97, 0.9])
# renglones azules
for y in range(160, H, 64):
    for dy, a in ((-1, .35), (0, .8), (1, .8), (2, .35)):
        yy = y + dy
        if 0 <= yy < H: img[yy] = img[yy] * (1 - a * .55) + np.array([0xA9, 0xC6, 0xE8]) * a * .55
# margen rojo
for dx, a in ((-1, .4), (0, .9), (1, .9), (2, .4)):
    img[:, 120 + dx] = img[:, 120 + dx] * (1 - a * .6) + np.array([0xF0, 0x9A, 0x9A]) * a * .6
# viñeta suave
yy, xx = np.mgrid[0:H, 0:W]
v = 1 - 0.07 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
img *= v[..., None]
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save('kit/assets/papel.jpg', quality=92)
print('ok')
