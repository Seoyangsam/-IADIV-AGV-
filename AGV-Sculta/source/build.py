"""Generate the model, run Sculta's strict scene export and bundle an offline site."""
from pathlib import Path
import base64, json, os, subprocess, sys
here=Path(__file__).resolve().parent
root=here.parent
os.chdir(root)
mods=next(p for p in [root/'node_modules',root.parent/'node_modules'] if (p/'sculta-3d').exists())
if not os.environ.get('SKIP_MESH'):
 subprocess.run([sys.executable,'source/design.py'],check=True)
 with open('source/sculta-build.txt','w',encoding='utf-8') as stream:
  for model in ['AGV-2A']:
   subprocess.run(['node',str(mods/'sculta-3d/bin/sculta.mjs'),'eval','--strict','--unit','mm','--scene','--out',f'assets/{model}.glb',f'source/{model}.sculta'],stdout=stream,check=True)
subprocess.run(['node','-e',"""require('esbuild').buildSync({entryPoints:['source/main.js'],outfile:'source/viewer.min.js',bundle:true,minify:true,format:'iife',target:'es2020'})"""],check=True)
def encode(p):return base64.b64encode(Path(p).read_bytes()).decode()
def txt(p):return (here/p).read_text(encoding='utf-8')
def data(key,p):return f'<script id="{key}" type="application/octet-stream">'+encode(p)+'</script>'
s=txt('base.html')
pics={p.stem[4:8]:'data:image/webp;base64,'+encode(p) for p in Path('assets').glob('*.webp')}
assert len(pics)==16
s=s.replace('<!--VIEW-->',txt('view.html')).replace('<!--STUDIO-->',txt('studio.html')).replace('</style>',txt('style.css')+'</style>')
s+=data('scultaAsset','assets/AGV-2A.glb')
s+='<script id="photoAssets" type="application/json">'+json.dumps(pics,sort_keys=True)+'</script>'
s+='<script>'+txt('viewer.min.js').replace('</script','<\\/script')+'</script><div hidden>'+txt('THREE-LICENSE.txt')+'</div></html>'
Path('AGV-Sculta.html').write_text(s,encoding='utf-8')
