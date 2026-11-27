"""Comprobación automatizada de interfaz. No es validación con participantes."""
from pathlib import Path
from datetime import date, timedelta
import os
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
out=root/'evidencias/modulo04';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    opts={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**opts)
    page=browser.new_page(viewport={'width':1280,'height':900},color_scheme='light')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((root/'prototipo/ReCircula_Campus_Prototipo_v3.html').read_text(encoding='utf-8'))
    expect(page.locator('#view [aria-label="Cargando"]')).to_be_visible();page.screenshot(path=out/'01_carga.png')
    expect(page.get_by_role('heading',name='Buscar recurso')).to_be_visible()
    today=date.fromisoformat(page.locator('#hoy').inner_text())
    def day(n):return (today+timedelta(days=n)).isoformat()
    def role(v):
        page.locator('#role').select_option(v);page.wait_for_timeout(500)
    def tab(v):
        page.locator(f'[data-tab="{v}"]').click();page.wait_for_timeout(500)
    def act(v,i=None):
        sel=f'[data-act="{v}"]'+(f'[data-id="{i}"]' if i is not None else '')
        page.locator(sel).click();page.wait_for_timeout(500)
    def request(r,a,b):
        tab('cat');card=page.locator('article').filter(has=page.locator(f'#si{r}'));card.locator('summary').click();page.locator(f'#si{r}').fill(a);page.locator(f'#sf{r}').fill(b);act('solicitar',r)
    def card(i):return page.locator('article').filter(has_text=f'Solicitud #{i} ·')
    def shot(name):page.screenshot(path=out/name,full_page=True)
    role('Solicitante 2');tab('sol');expect(page.get_by_text('Aún no hay solicitudes.')).to_be_visible();shot('02_vacio.png');print('B01 PASS: carga y estado vacío')
    role('Solicitante');request(2,day(0),day(1));expect(card(2)).to_contain_text('Pendiente');shot('03_solicitud.png')
    role('Propietario');act('aprobar',2);expect(card(2)).to_contain_text('Aprobada');act('entregar',2);expect(card(2)).to_contain_text('En préstamo');act('devolver',2);expect(card(2)).to_contain_text('Devuelta');shot('04_devolucion.png');print('B02 PASS: solicitud, aprobación, entrega, devolución')
    role('Solicitante');request(3,day(3),day(4));role('Solicitante 2');request(3,day(3),day(5));role('Propietario');act('aprobar',3);act('aprobar',4);expect(card(3)).to_contain_text('Aprobada');expect(card(4)).to_contain_text('Rechazada');expect(page.locator('#msg')).to_contain_text('No se pudo aprobar');shot('05_conflicto.png');print('B03 PASS: error por conflicto de fechas')
    role('Coordinador');tab('rec');page.locator('article').filter(has_text='Kit Arduino Uno').get_by_text('Retirar por mantenimiento').click();page.locator('#mi3').fill(day(3));page.locator('#mf3').fill(day(5));act('mant',3);expect(page.locator('article').filter(has_text='Kit Arduino Uno')).to_contain_text('Mantenimiento programado');shot('06_mantenimiento_programado.png');tab('sol');expect(card(3)).to_contain_text('Requiere reasignación');shot('07_reasignacion.png');page.locator('#simdate').fill(day(3));act('avanzar');tab('rec');expect(page.locator('article').filter(has_text='Kit Arduino Uno')).to_contain_text('En mantenimiento');shot('08_mantenimiento_activo.png');page.locator('#simdate').fill(day(6));act('avanzar');act('fin-mant',3);tab('sol');expect(card(3)).to_contain_text('Reoferta #1');expect(card(3)).to_contain_text('Pendiente');shot('09_reoferta.png');print('B04 PASS: mantenimiento programado, activo y reoferta')
    assert not errors,errors
    print('Chromium:',browser.version,'| errores JavaScript:',len(errors))
    browser.close()
