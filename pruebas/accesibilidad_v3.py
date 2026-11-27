from pathlib import Path
from playwright.sync_api import sync_playwright
from datetime import date,timedelta
import os,hashlib,shutil
root=Path(__file__).resolve().parents[1]
html=root/'prototipo/ReCircula_Campus_Prototipo_v3.html'
if not html.exists(): html=root.parent/'U4_M04/prototipo/ReCircula_Campus_Prototipo_v3.html'
out=root/'evidencias/modulo05';out.mkdir(parents=True,exist_ok=True)
source=html.read_text(encoding='utf8')
print('SHA256:',hashlib.sha256(html.read_bytes()).hexdigest())
with sync_playwright() as p:
    exe=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
    b=p.chromium.launch(headless=True,executable_path=exe,args=['--no-sandbox'])
    print('Chromium:',b.version,'| comprobación automatizada, no participantes')
    def page_for(theme='light',width=1280):
        pg=b.new_page(viewport={'width':width,'height':900},color_scheme=theme)
        pg.set_content(source);pg.wait_for_selector('#view article');return pg
    def contrast(a,b):
        def lum(s):
            if len(s)==4:s="#"+"".join(x*2 for x in s[1:])
            v=[int(s[i:i+2],16)/255 for i in (1,3,5)]
            return sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for w,x in zip((.2126,.7152,.0722),v))
        x,y=sorted((lum(a),lum(b)));return (y+.05)/(x+.05)
    for theme in ('light','dark'):
        pg=page_for(theme)
        c=pg.evaluate('''()=>Object.fromEntries(['bg','sf','tx','mu','ac','at','bd','er','ok','wa'].map(k=>[k,getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim()]))''')
        for a,z in [('tx','sf'),('tx','bg'),('mu','sf'),('mu','bg'),('at','ac'),('er','sf'),('ok','sf'),('wa','sf'),('bd','sf'),('wa','bg')]:
            print(f'CONTRASTE {theme} {a}/{z}: {contrast(c[a],c[z]):.2f}:1')
        pg.screenshot(path=out/f'01_catalogo_{theme}.png',full_page=True)
        pg.close()
    pg=page_for();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
    def wait():pg.wait_for_timeout(550)
    def roles(r):pg.locator('#role').select_option(r);wait()
    def tab(t):pg.locator(f'[data-tab="{t}"]').click();wait()
    def labels(name):
        bad=pg.evaluate('''()=>[...document.querySelectorAll('input,select,textarea')].filter(e=>e.getClientRects().length && ![...e.labels||[]].some(l=>l.getClientRects().length && l.textContent.trim())).map(e=>e.id)''')
        print('ETIQUETAS',name,'sin etiqueta visible:',bad)
    labels('catalogo cerrado'); pg.locator('article').filter(has_text='Calculadora científica').locator('summary').click();labels('formulario solicitud')
    pg.locator('[data-act="solicitar"][data-id="1"]').click();print('ERROR vacío:',pg.locator('#msg').inner_text(),'| role:',pg.locator('#msg').get_attribute('role'));pg.screenshot(path=out/'02_error.png',full_page=True)
    # Teclado: empezar desde el inicio, alcanzar filtros, activar botón y comprobar foco tras render.
    pg=page_for(); trail=[]
    for i in range(25):
        pg.keyboard.press('Tab');v=pg.evaluate('''()=>{let e=document.activeElement;return {id:e.id,act:e.dataset.act||'',tab:e.dataset.tab||'',tag:e.tagName,outline:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth}}''');trail.append(v)
        if v['act']=='filtrar':break
    print('TAB hasta filtros:',trail)
    pg.screenshot(path=out/'03_foco_teclado.png',full_page=True)
    pg.keyboard.press('Enter');wait();print('FOCO tras aplicar filtros:',pg.evaluate('document.activeElement.tagName+":"+document.activeElement.id'))
    # recorrido T1 con teclado tras nueva navegación; avanzar entre controles nativos, fechas con input fill solo para reproducibilidad
    pg=page_for(); today=date.fromisoformat(pg.locator('#hoy').inner_text());a=today.isoformat();z=(today+timedelta(days=1)).isoformat()
    pg.locator('article').filter(has_text='Calculadora científica').locator('summary').focus();pg.keyboard.press('Enter');pg.locator('#si1').fill(a);pg.locator('#sf1').fill(z);pg.locator('[data-act="solicitar"][data-id="1"]').focus();pg.keyboard.press('Enter');wait();print('T1 técnica (fechas fill, activación teclado):',pg.locator('article').filter(has_text='Solicitud #2').inner_text().replace('\n',' | '));print('FOCO tras enviar:',pg.evaluate('document.activeElement.tagName'))
    roles('Propietario'); labels('solicitudes propietario');pg.locator('[data-act="aprobar"][data-id="2"]').click();wait();pg.locator('[data-act="entregar"][data-id="2"]').click();wait();pg.locator('[data-act="devolver"][data-id="2"]').click();wait();print('T2 técnica:',pg.locator('article').filter(has_text='Solicitud #2').inner_text().replace('\n',' | '))
    assert 'Devuelta' in pg.locator('article').filter(has_text='Solicitud #2').inner_text()
    tab('rec'); recurso=pg.locator('article').filter(has_text='Calculadora científica').inner_text(); print('T2 recurso:',recurso.replace('\n',' | '));assert 'Disponible' in recurso
    # T3 misma fecha de inicio que el guion; crear reserva aprobada y luego programar
    roles('Solicitante');tab('cat');pg.locator('article').filter(has_text='Kit Arduino').locator('summary').click();pg.locator('#si3').fill(a);pg.locator('#sf3').fill(z);pg.locator('[data-act="solicitar"][data-id="3"]').click();wait();roles('Propietario');pg.locator('[data-act="aprobar"][data-id="3"]').click();wait();roles('Coordinador');tab('rec');pg.locator('article').filter(has_text='Kit Arduino').locator('summary').click();labels('mantenimiento y reloj');pg.locator('#mi3').fill(a);pg.locator('#mf3').fill(z);pg.locator('[data-act="mant"][data-id="3"]').click();wait();print('T3 recurso:',pg.locator('article').filter(has_text='Kit Arduino').inner_text().replace('\n',' | '));tab('sol');print('T3 solicitud:',pg.locator('article').filter(has_text='Solicitud #3').inner_text().replace('\n',' | '));pg.screenshot(path=out/'04_t3_reasignacion.png',full_page=True)
    assert 'Requiere reasignación' in pg.locator('article').filter(has_text='Solicitud #3').inner_text()
    pg=page_for(width=360); print('MÓVIL 360 px: viewport/documento',pg.evaluate('[innerWidth,document.documentElement.scrollWidth]'));pg.screenshot(path=out/'05_movil.png',full_page=True)
    b.close()
