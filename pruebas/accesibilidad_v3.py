"""Comprobación automatizada de accesibilidad. No sustituye una auditoría manual WCAG 2.1 AA."""
from pathlib import Path
from datetime import date, timedelta
import hashlib
import os
import shutil

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = root / 'prototipo/ReCircula_Campus_Prototipo_v3.html'
if not html.exists():
    html = root.parent / 'U4_M04/prototipo/ReCircula_Campus_Prototipo_v3.html'
out = Path(os.environ.get('RECIRCULA_EVIDENCE_DIR', root / 'artifacts/browser-tests/accessibility'))
out.mkdir(parents=True, exist_ok=True)
result = out / 'resultado.txt'
findings_file = out / 'hallazgos.txt'
lines = []
warnings = []
failures = []


def record(level, name, detail=''):
    line = f'{level} {name}' + (f' — {detail}' if detail else '')
    print(line)
    lines.append(line)
    if level == 'WARN':
        warnings.append(line)
    elif level == 'FAIL':
        failures.append(line)


def check(name, condition, detail=''):
    if condition:
        record('PASS', name, detail)
    else:
        record('FAIL', name, detail)


def contrast(a, b):
    def lum(value):
        if len(value) == 4:
            value = '#' + ''.join(x * 2 for x in value[1:])
        channels = [int(value[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        return sum(
            weight * (x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)
            for weight, x in zip((.2126, .7152, .0722), channels)
        )

    x, y = sorted((lum(a), lum(b)))
    return (y + .05) / (x + .05)


def main():
    record('INFO', 'Comprobación automatizada de accesibilidad V3')
    record('INFO', 'No sustituye una auditoría manual WCAG 2.1 AA ni pruebas con usuarios.')
    record('INFO', f'HTML: {html}')
    record('INFO', f'SHA256: {hashlib.sha256(html.read_bytes()).hexdigest()}')
    source = html.read_text(encoding='utf-8')
    errors = []
    console_errors = []

    with sync_playwright() as p:
        exe = os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
        browser = p.chromium.launch(headless=True, executable_path=exe, args=['--no-sandbox'])
        record('INFO', f'Chromium: {browser.version}')

        def page_for(theme='light', width=1280):
            pg = browser.new_page(
                viewport={'width': width, 'height': 900},
                color_scheme=theme,
            )
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
            pg.set_content(source)
            pg.wait_for_selector('#view article')
            return pg

        try:
            for theme in ('light', 'dark'):
                pg = page_for(theme)
                colors = pg.evaluate(
                    '''() => Object.fromEntries(['bg','sf','tx','mu','ac','at','bd','er','ok','wa']
                    .map(k => [k, getComputedStyle(document.documentElement).getPropertyValue('--' + k).trim()]))'''
                )
                for foreground, background in [
                    ('tx', 'sf'), ('tx', 'bg'), ('mu', 'sf'), ('mu', 'bg'),
                    ('at', 'ac'), ('er', 'sf'), ('ok', 'sf'), ('wa', 'sf'), ('wa', 'bg'),
                ]:
                    ratio = contrast(colors[foreground], colors[background])
                    check(
                        f'Contraste texto {theme} {foreground}/{background}',
                        ratio >= 4.5,
                        f'{ratio:.2f}:1 (mínimo 4.5:1 para texto normal)',
                    )
                border_ratio = contrast(colors['bd'], colors['sf'])
                if border_ratio < 3:
                    record(
                        'WARN',
                        f'Contraste de borde {theme} bd/sf',
                        f'{border_ratio:.2f}:1; revisar manualmente el requisito 1.4.11 de componentes de interfaz',
                    )
                else:
                    record('PASS', f'Contraste de borde {theme} bd/sf', f'{border_ratio:.2f}:1')
                pg.screenshot(path=out / f'01_catalogo_{theme}.png', full_page=True)
                pg.close()

            pg = page_for()
            check('Idioma del documento', pg.locator('html').get_attribute('lang') == 'es')
            check('Título del documento', 'ReCircula Campus' in pg.title(), pg.title())
            check('Un solo h1', pg.locator('h1').count() == 1)
            check('h1 con nombre', 'ReCircula Campus' in pg.locator('h1').inner_text())
            headings = pg.evaluate('''() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
                .filter(h => h.getClientRects().length).map(h => h.tagName)''')
            check('Estructura de encabezados sin saltos', headings == ['H1', 'H2'], ' → '.join(headings))
            check('Landmark header', pg.locator('header').count() == 1)
            check('Landmark main', pg.locator('main').count() == 1)
            check('Landmark nav con nombre', pg.locator('nav[aria-label="Secciones"]').count() == 1)
            check('Sección principal', pg.locator('section#view').count() == 1)
            check('Mensaje con rol y aria-live', pg.locator('#msg[role="status"][aria-live="polite"]').count() == 1)
            check('Pestaña activa identificada', pg.locator('[data-tab="cat"][aria-current="page"]').count() == 1)
            images = pg.evaluate('''() => [...document.images].map(i => ({src: i.getAttribute('src'), alt: i.getAttribute('alt')}))''')
            if not images:
                record('PASS', 'Imágenes', 'no hay imágenes en la interfaz')
            else:
                missing_alt = [i for i in images if i['alt'] is None or not i['alt'].strip()]
                check('Textos alternativos de imágenes', not missing_alt, str(missing_alt))

            def controls_without_labels(page):
                return page.evaluate('''() => {
                    const visible = e => e.getClientRects().length &&
                        !e.closest('details:not([open])') &&
                        getComputedStyle(e).visibility !== 'hidden';
                    return [...document.querySelectorAll('input,select,textarea')]
                        .filter(visible)
                        .filter(e => ![...(e.labels || [])].some(l => visible(l) && l.textContent.trim()))
                        .map(e => e.id || e.outerHTML);
                }''')

            def buttons_without_names(page):
                return page.evaluate('''() => {
                    const visible = e => e.getClientRects().length &&
                        !e.closest('details:not([open])') &&
                        getComputedStyle(e).visibility !== 'hidden';
                    return [...document.querySelectorAll('button')]
                        .filter(visible)
                        .filter(e => !e.innerText.trim() && !e.getAttribute('aria-label'))
                        .map(e => e.outerHTML);
                }''')

            bad = controls_without_labels(pg)
            check('Etiquetas en catálogo cerrado', not bad, str(bad))
            bad_buttons = buttons_without_names(pg)
            check('Botones con nombre accesible', not bad_buttons, str(bad_buttons))

            pg.locator('article').filter(has_text='Calculadora científica').locator('summary').click()
            bad = controls_without_labels(pg)
            check('Etiquetas en formulario de solicitud', not bad, str(bad))
            pg.locator('[data-act="solicitar"][data-id="1"]').click()
            record('INFO', f'Error vacío: {pg.locator("#msg").inner_text()}')
            check('Error anunciado como alert', pg.locator('#msg[role="alert"]').count() == 1)
            pg.screenshot(path=out / '02_error.png', full_page=True)

            pg = page_for()
            trail = []
            reached = False
            for _ in range(25):
                pg.keyboard.press('Tab')
                info = pg.evaluate('''() => { const e = document.activeElement; return {
                    id: e.id, act: e.dataset.act || '', tab: e.dataset.tab || '', tag: e.tagName,
                    outline: getComputedStyle(e).outlineStyle, width: getComputedStyle(e).outlineWidth
                }}''')
                trail.append(info)
                if info['act'] == 'filtrar':
                    reached = True
                    break
            check('Navegación por teclado alcanza filtros', reached, f'{len(trail)} tabulaciones')
            if reached:
                last = trail[-1]
                check('Indicador de foco visible en filtros', last['outline'] == 'solid' and last['width'] == '3px',
                      f"outline={last['outline']} width={last['width']}")
                pg.screenshot(path=out / '03_foco_teclado.png', full_page=True)
                pg.keyboard.press('Enter')
                pg.wait_for_timeout(550)
                focus_after = pg.evaluate('document.activeElement.tagName + ":" + document.activeElement.id')
                if focus_after == 'BODY:':
                    record('WARN', 'Foco después de aplicar filtros', 'el foco vuelve a BODY; revisar continuidad de foco')
                else:
                    record('PASS', 'Foco después de aplicar filtros', focus_after)

            pg = page_for()
            today = date.fromisoformat(pg.locator('#hoy').inner_text())
            start = today.isoformat()
            end = (today + timedelta(days=1)).isoformat()
            pg.locator('article').filter(has_text='Calculadora científica').locator('summary').focus()
            pg.keyboard.press('Enter')
            pg.locator('#si1').fill(start)
            pg.locator('#sf1').fill(end)
            pg.locator('[data-act="solicitar"][data-id="1"]').focus()
            pg.keyboard.press('Enter')
            pg.wait_for_timeout(550)
            t1 = pg.locator('article').filter(has_text='Solicitud #2').inner_text().replace('\n', ' | ')
            record('INFO', f'T1 técnica (fechas fill, activación teclado): {t1}')
            check('T1 crea solicitud pendiente', 'Pendiente' in t1)
            record('INFO', f'Foco tras enviar: {pg.evaluate("document.activeElement.tagName")}')

            pg.locator('#role').select_option('Propietario')
            pg.wait_for_timeout(550)
            bad = controls_without_labels(pg)
            check('Etiquetas en solicitudes del propietario', not bad, str(bad))
            pg.locator('[data-act="aprobar"][data-id="2"]').click()
            pg.wait_for_timeout(550)
            pg.locator('[data-act="entregar"][data-id="2"]').click()
            pg.wait_for_timeout(550)
            pg.locator('[data-act="devolver"][data-id="2"]').click()
            pg.wait_for_timeout(550)
            t2 = pg.locator('article').filter(has_text='Solicitud #2').inner_text().replace('\n', ' | ')
            record('INFO', f'T2 técnica: {t2}')
            check('T2 termina en devuelta', 'Devuelta' in t2)
            pg.locator('[data-tab="rec"]').click()
            pg.wait_for_timeout(550)
            resource = pg.locator('article').filter(has_text='Calculadora científica').inner_text()
            record('INFO', f'T2 recurso: {resource.replace(chr(10), " | ")}')
            check('T2 recurso disponible', 'Disponible' in resource)

            pg.locator('#role').select_option('Solicitante')
            pg.wait_for_timeout(550)
            pg.locator('[data-tab="cat"]').click()
            pg.wait_for_timeout(550)
            pg.locator('article').filter(has_text='Kit Arduino').locator('summary').click()
            pg.locator('#si3').fill(start)
            pg.locator('#sf3').fill(end)
            pg.locator('[data-act="solicitar"][data-id="3"]').click()
            pg.wait_for_timeout(550)
            pg.locator('#role').select_option('Propietario')
            pg.wait_for_timeout(550)
            pg.locator('[data-act="aprobar"][data-id="3"]').click()
            pg.wait_for_timeout(550)
            pg.locator('#role').select_option('Coordinador')
            pg.wait_for_timeout(550)
            pg.locator('[data-tab="rec"]').click()
            pg.wait_for_timeout(550)
            pg.locator('article').filter(has_text='Kit Arduino').locator('summary').click()
            bad = controls_without_labels(pg)
            check('Etiquetas en mantenimiento y reloj', not bad, str(bad))
            pg.locator('#mi3').fill(start)
            pg.locator('#mf3').fill(end)
            pg.locator('[data-act="mant"][data-id="3"]').click()
            pg.wait_for_timeout(550)
            t3_resource = pg.locator('article').filter(has_text='Kit Arduino').inner_text().replace('\n', ' | ')
            record('INFO', f'T3 recurso: {t3_resource}')
            pg.locator('[data-tab="sol"]').click()
            pg.wait_for_timeout(550)
            t3_request = pg.locator('article').filter(has_text='Solicitud #3').inner_text().replace('\n', ' | ')
            record('INFO', f'T3 solicitud: {t3_request}')
            check('T3 conserva solicitud para reasignación', 'Requiere reasignación' in t3_request)
            pg.screenshot(path=out / '04_t3_reasignacion.png', full_page=True)

            pg = browser.new_page(viewport={'width': 360, 'height': 900}, reduced_motion='reduce')
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.set_content(source)
            pg.wait_for_selector('#view [aria-label="Cargando"]')
            animation = pg.evaluate("getComputedStyle(document.querySelector('.spin')).animationName")
            check('Movimiento reducido respetado', animation == 'none', f'animation-name={animation}')
            pg.wait_for_selector('#view article')
            dimensions = pg.evaluate('[innerWidth, document.documentElement.scrollWidth]')
            record('INFO', f'Móvil 360 px: viewport/documento {dimensions}')
            check('Sin desbordamiento horizontal a 360 px', dimensions[1] <= dimensions[0] + 1, str(dimensions))
            pg.screenshot(path=out / '05_movil.png', full_page=True)

            check('Sin errores JavaScript', not errors, str(errors))
            check('Sin errores de consola', not console_errors, str(console_errors))
        finally:
            browser.close()


try:
    main()
except Exception as exc:
    record('FAIL', 'Ejecución de la comprobación', str(exc))
    raise
finally:
    summary = f'RESUMEN: PASS={sum(1 for x in lines if x.startswith("PASS"))} ' \
              f'WARN={len(warnings)} FAIL={len(failures)}'
    record('INFO', summary)
    result.write_text('\n'.join(lines) + '\n', encoding='utf-8')
    findings = []
    findings.append('Hallazgos de la comprobación automatizada de accesibilidad V3')
    findings.append('Alcance: comprobaciones automatizadas; no es una auditoría WCAG 2.1 AA completa.')
    findings.append('No se evaluó con lectores de pantalla, usuarios participantes, zoom 200%, texto espaciado ni todos los criterios manuales.')
    findings.append('')
    if warnings:
        findings.append('Advertencias:')
        findings.extend(warnings)
    if failures:
        findings.append('')
        findings.append('Fallos:')
        findings.extend(failures)
    if not warnings and not failures:
        findings.append('Sin advertencias ni fallos en las comprobaciones automatizadas ejecutadas.')
    findings_file.write_text('\n'.join(findings) + '\n', encoding='utf-8')

if failures:
    raise SystemExit(1)
