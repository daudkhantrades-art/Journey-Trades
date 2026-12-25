"""Run once after buying the domain:  python tools/set-domain.py yourdomain.com"""
import sys, json, glob
old, new = 'journey-trades-pi.vercel.app', sys.argv[1].lower().replace('https://', '').strip('/')
for f in glob.glob('*.html') + ['sitemap.xml', 'robots.txt', 'llms.txt']:
    s = open(f, encoding='utf-8').read()
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(old, new))
v = json.load(open('vercel.json'))
v.setdefault('redirects', []).append({'source': '/:path*', 'has': [{'type': 'host', 'value': old}], 'destination': 'https://' + new + '/:path*', 'permanent': True})
json.dump(v, open('vercel.json', 'w'), indent=2)
print('Domain set to', new)
