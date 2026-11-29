"""Comprobación automatizada de interfaz. No es validación con participantes."""
from pathlib import Path
from datetime import date, timedelta
import hashlib
import os

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
html = root / 'prototipo/ReCircula_Campus_Prototipo_v3.html'
out = Path(os.environ.get('RECIRCULA_EVIDENCE_DIR', root / 'artifacts/browser-tests/functional'))
out.mkdir(parents=True, exist_ok=True)
result = out / 'resultado.txt'
lines = []


def log(message):
    print(message)
    lines.append(message)


def check(name, condition, detail=''):
    if not condition:
        raise AssertionError(f'{name} falló' + (f': {detail}' if detail else ''))
    log(f'PASS {name}' + (f' — {detail}' if detail else ''))


def main():
    log('Comprobación automatizada de interfaz V3; no sustituye pruebas con participantes.')
    log(f'HTML: {html}')
    log(f'SHA256: {hashlib.sha256(html.read_bytes()).hexdigest()}')

    with sync_playwright() as p:
        opts = {'headless': True, 'args': ['--no-sandbox']}
        if os.environ.get('CHROMIUM_PATH'):
            opts['executable_path'] = os.environ['CHROMIUM_PATH']
        browser = p.chromium.launch(**opts)
        try:
            page = browser.new_page(viewport={'width': 1280, 'height': 900}, color_scheme='light')
            errors = []
            console_errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)

            page.set_content(html.read_text(encoding='utf-8'))
            expect(page.locator('#view [aria-label="Cargando"]')).to_be_visible()
            page.screenshot(path=out / '01_carga.png')

            expect(page).to_have_title('ReCircula Campus · Prototipo V3')
            expect(page.locator('header h1')).to_contain_text('ReCircula Campus')
            expect(page.get_by_role('heading', name='Buscar recurso')).to_be_visible()
            expect(page.locator('#role')).to_have_value('Solicitante')
            expect(page.locator('#msg')).to_have_attribute('role', 'status')
            expect(page.locator('#msg')).to_have_attribute('aria-live', 'polite')
            expect(page.locator('#view')).to_have_attribute('aria-live', 'off')
            expect(page.locator('#nav')).to_have_attribute('aria-label', 'Secciones')
            expect(page.locator('[data-tab="cat"]')).to_have_attribute('aria-current', 'page')
            expect(page.locator('[data-tab="sol"]')).to_be_visible()
            expect(page.locator('[data-tab="rec"]')).to_be_visible()
            expect(page.locator('[data-tab="his"]')).to_have_count(0)
            expect(page.locator('#view article')).to_have_count(4)

            today = date.fromisoformat(page.locator('#hoy').inner_text())

            def day(n):
                return (today + timedelta(days=n)).isoformat()

            def role(value):
                page.locator('#role').select_option(value)
                page.wait_for_timeout(500)

            def tab(value):
                page.locator(f'[data-tab="{value}"]').click()
                page.wait_for_timeout(500)

            def act(value, item=None):
                selector = f'[data-act="{value}"]' + (f'[data-id="{item}"]' if item is not None else '')
                page.locator(selector).click()
                page.wait_for_timeout(500)

            def request(item, start, end):
                tab('cat')
                card = page.locator('article').filter(has=page.locator(f'#si{item}'))
                card.locator('summary').click()
                page.locator(f'#si{item}').fill(start)
                page.locator(f'#sf{item}').fill(end)
                act('solicitar', item)

            def card(item):
                return page.locator('article').filter(has_text=f'Solicitud #{item} ·')

            def shot(name):
                page.screenshot(path=out / name, full_page=True)

            def message(text, role_value='alert'):
                expect(page.locator('#msg')).to_have_attribute('role', role_value)
                expect(page.locator('#msg')).to_contain_text(text)

            role('Solicitante 2')
            tab('sol')
            expect(page.get_by_text('Aún no hay solicitudes.')).to_be_visible()
            shot('02_vacio.png')
            log('B01 PASS: carga, interfaz y estado vacío')

            role('Solicitante')
            request(2, day(0), day(1))
            expect(card(2)).to_contain_text('Pendiente')
            shot('03_solicitud.png')

            role('Propietario')
            act('aprobar', 2)
            expect(card(2)).to_contain_text('Aprobada')
            act('entregar', 2)
            expect(card(2)).to_contain_text('En préstamo')
            act('devolver', 2)
            expect(card(2)).to_contain_text('Devuelta')
            shot('04_devolucion.png')
            log('B02 PASS: solicitud, aprobación, entrega y devolución')

            role('Solicitante')
            request(3, day(3), day(4))
            role('Solicitante 2')
            request(3, day(3), day(5))
            role('Propietario')
            act('aprobar', 3)
            act('aprobar', 4)
            expect(card(3)).to_contain_text('Aprobada')
            expect(card(4)).to_contain_text('Rechazada')
            message('No se pudo aprobar')
            shot('05_conflicto.png')
            log('B03 PASS: error por conflicto de fechas')

            role('Coordinador')
            tab('rec')
            page.locator('article').filter(has_text='Kit Arduino Uno').get_by_text('Retirar por mantenimiento').click()
            page.locator('#mi3').fill(day(3))
            page.locator('#mf3').fill(day(5))
            act('mant', 3)
            expect(page.locator('article').filter(has_text='Kit Arduino Uno')).to_contain_text('Mantenimiento programado')
            shot('06_mantenimiento_programado.png')
            tab('sol')
            expect(card(3)).to_contain_text('Requiere reasignación')
            shot('07_reasignacion.png')
            page.locator('#simdate').fill(day(3))
            act('avanzar')
            tab('rec')
            expect(page.locator('article').filter(has_text='Kit Arduino Uno')).to_contain_text('En mantenimiento')
            shot('08_mantenimiento_activo.png')
            page.locator('#simdate').fill(day(6))
            act('avanzar')
            act('fin-mant', 3)
            tab('sol')
            expect(card(3)).to_contain_text('Reoferta #1')
            expect(card(3)).to_contain_text('Pendiente')
            shot('09_reoferta.png')
            log('B04 PASS: mantenimiento programado, activo y reoferta')

            page.locator('#reset').click()
            page.wait_for_timeout(500)
            message('Datos de prueba reiniciados.', 'status')
            role('Solicitante')
            tab('cat')

            page.locator('article').filter(has_text='Mouse inalámbrico').locator('summary').click()
            act('solicitar', 2)
            message('Indica fecha de inicio y de fin.')

            page.locator('#si2').fill(day(2))
            page.locator('#sf2').fill(day(1))
            act('solicitar', 2)
            message('La fecha de fin es anterior al inicio.')

            page.locator('#si2').fill(day(-1))
            page.locator('#sf2').fill(day(0))
            act('solicitar', 2)
            message('No se puede solicitar con una fecha en el pasado.')

            page.locator('#fi').fill(day(2))
            page.locator('#ff').fill(day(1))
            act('filtrar')
            message('La fecha final no puede ser anterior a la inicial.')

            role('Coordinador')
            tab('rec')
            page.locator('article').filter(has_text='Kit Arduino Uno').get_by_text('Retirar por mantenimiento').click()
            page.locator('#mi3').fill(day(2))
            page.locator('#mf3').fill(day(1))
            act('mant', 3)
            message('Indica un rango de mantenimiento válido, no pasado.')

            role('Solicitante')
            tab('rec')
            page.locator('article').filter(has_text='Calculadora científica').locator('summary').click()
            page.locator('#av1').fill('corto')
            act('averia', 1)
            message('Describe la avería con al menos 10 caracteres.')

            page.locator('#reset').click()
            page.wait_for_timeout(500)
            role('Solicitante')
            request(2, day(0), day(1))
            role('Propietario')
            tab('sol')
            page.locator('article').filter(has_text='Solicitud #2').locator('summary').click()
            act('rechazar', 2)
            message('El motivo del rechazo es obligatorio.')
            shot('10_validaciones.png')
            log('B05 PASS: validaciones de formularios, filtros y rechazo')

            page.locator('#reset').click()
            page.wait_for_timeout(500)
            role('Solicitante 2')
            tab('sol')
            expect(page.get_by_text('Aún no hay solicitudes.')).to_be_visible()
            expect(card(1)).to_have_count(0)
            shot('11_reinicio.png')
            log('B06 PASS: reinicio de datos de prueba')

            assert not errors, f'Errores JavaScript: {errors}'
            assert not console_errors, f'Errores de consola: {console_errors}'
            log(f'Chromium: {browser.version} | errores JavaScript: {len(errors)} | errores de consola: {len(console_errors)}')
        finally:
            browser.close()


try:
    main()
except Exception as exc:
    log(f'FAIL: {exc}')
    result.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    raise
else:
    result.write_text('\n'.join(lines) + '\n', encoding='utf-8')
