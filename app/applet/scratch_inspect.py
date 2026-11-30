import urllib.request
import re
import json

urls = ["https://rainbyte.studio", "https://rainbyte.studio/en/", "https://rainbyte.studio/el/"]
found_logos = set()

for url in urls:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    try:
        html = urllib.request.urlopen(req, timeout=10).read().decode("utf-8")
        print(f"=== {url} ===")
        # search for img with class or id logo or src with logo
        imgs = re.findall(r'<img[^>]+>', html, re.I)
        for img in imgs:
            if 'logo' in img.lower() or 'brand' in img.lower():
                print("Logo img tag:", img)
        
        # search for header brand / logo
        header = re.findall(r'<header[^>]*>.*?</header>', html, re.DOTALL | re.I)
        if header:
            print("Header snippet:", header[0][:500])
            for h_img in re.findall(r'<img[^>]+>', header[0], re.I):
                print("Header img:", h_img)
            for h_svg in re.findall(r'<svg[^>]*>.*?</svg>', header[0], re.DOTALL | re.I):
                print("Header svg found! Length:", len(h_svg))
        
        all_imgs = re.findall(r'https?://[^\s"\'<>]+(?:png|svg|webp|jpg)', html, re.I)
        for i in all_imgs:
            if 'logo' in i.lower():
                found_logos.add(i)
    except Exception as e:
        print("Error fetching", url, e)

print("Found logos:")
for l in found_logos:
    print(" -", l)
