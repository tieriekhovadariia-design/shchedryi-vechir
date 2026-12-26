# Збирає весь сайт в один файл для пересилання в Telegram: python3 build-single.py
import re,base64,mimetypes
b=lambda f:'data:%s;base64,%s'%({'webp':'image/webp','woff2':'font/woff2','png':'image/png'}[f.split('.')[-1]],base64.b64encode(open(f,'rb').read()).decode())
h=open('index.html',encoding='utf8').read();css=open('site.css',encoding='utf8').read()
css=re.sub(r'url\(([\w-]+\.(?:webp|woff2))\)',lambda m:f'url({b(m[1])})',css)
h=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>','',h).replace('<link rel="stylesheet" href="site.css">','<style>'+css+'</style>')
A={f:b(f) for f in('h-company.webp','h-all.webp','h-kids.webp','h-self.webp','snowman.webp','bg-wide.webp')}
def js(m):
    s=open(m[1],encoding='utf8').read()
    if m[1]=='site.js': s=s.replace('src="h-${id}.webp"','src="${ASSET[`h-${id}.webp`]}"').replace('src="snowman.webp"','src="${ASSET[`snowman.webp`]}"')
    if m[1]=='tools.js': s=s.replace("i.src = src;","i.src = ASSET[src] || src;")
    return '<script>'+s.replace('</script','<\\/script')+'</script>'
h=re.sub(r'<script src="([\w.-]+)"></script>',js,h).replace('<div id="bub"','<script>window.SINGLE=true;const ASSET='+repr(A)+'</script>\n<div id="bub"',1)
open('shchedryi-vechir.html','w',encoding='utf8').write(h);print(len(h)//1024,'KB')
