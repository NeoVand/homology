import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
T="Seamless tileable texture, perfectly flat orthographic top-down scan, completely even diffuse lighting without any shadows or highlights or vignette, photorealistic, high detail, albedo map, no text. "
P={
'limestone':T+"Warm ivory-beige finely honed limestone with tiny pores, faint fossils and soft cloudy variation. Very low contrast.",
'moss':T+"Dense short velvety cushion moss in several natural greens with tiny star-shaped shoots, small dark gaps.",
'slate':T+"Dark blue-grey natural cleft slate stone surface, subtle layered relief, low contrast.",
'walnut':T+"Dark oiled black walnut wood, straight fine grain running horizontally, a few elegant darker streaks, no knots, no planks.",
'brick':T+"Old weathered red-brown gothic brick wall, Flemish bond, thin light mortar joints, regular horizontal rows, 12 rows high.",
'rooftile':T+"Old dark red-brown clay beaver-tail roof tiles in regular overlapping horizontal rows, slightly weathered, 14 rows high.",
'slateroof':T+"Old dark grey slate roof shingles in regular overlapping horizontal rows, slightly weathered, 16 rows high.",
'cobble':T+"Old grey-brown granite cobblestone street, small rounded stones in rows, dark joints.",
'plaster':T+"Old lime plaster facade, pale ochre, gently uneven, faint stains, low contrast.",
'grass':T+"Short meadow grass seen from high above, natural muted greens, tiny variation.",
'bronze':T+"Aged bronze with dark brown-green patina and rubbed golden highlights, fine hammered relief.",
}
def g(k): return subprocess.run([sys.executable,'art/gen.py','tx_'+k,'1024x1024','medium',P[k]],capture_output=True,text=True).stdout.strip()
with ThreadPoolExecutor(5) as ex:
    for r in ex.map(g,sys.argv[1:] or P): print(r,flush=True)
