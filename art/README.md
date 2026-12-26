# The 3D art

Every coin world, cracked coin, character, hook, crystal, rocket and flame on the page is built from code in Blender. Nothing here is needed to run the site; it is for making the pictures again, or making new ones in the same style.

```sh
pip install bpy numpy scipy pillow opencv-python-headless
mkdir -p exr
python art.py btc eth --size 1024 --spp 96       # coin worlds   -> exr/art-btc.npy
python cast.py doge --spp 64                     # characters    -> exr/cast-doge.npy
python props.py lava-btc hook crystal rocket     # cut-out props -> exr/p-lava-btc.npy
python grade.py exr/art-btc.npy btc.webp bloom=.35 size=960   # glow, colour, grain
python figure.py ../public/gl/figure.bin         # the person in the ring of screens
python cracks.py ../public/gl/cracks.webp        # the crack map the 3D coins use
```

`lib.py` holds the lights, materials and shapes. The coin symbols in `glyph/` are from [cryptocurrency-icons](https://github.com/spothq/cryptocurrency-icons) (CC0).
