"""Exercise the local release. Start npm run preview before this script."""
from os import environ
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

BASE = 'http://127.0.0.1:' + environ.get('PORT', '4909') + '/'
errors = []


def new_page(browser, width, height, touch=False, reduced=False):
    page = browser.new_page(viewport={'width': width, 'height': height},
                            has_touch=touch, is_mobile=touch,
                            reduced_motion='reduce' if reduced else 'no-preference')
    page.set_default_timeout(6500)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:200]) if m.type == 'error' else None)
    page.on('response', lambda r: errors.append(str(r.status) + ' ' + r.url) if r.status >= 400 else None)
    page.on('request', lambda r: errors.append(r.url) if urlsplit(r.url).netloc != urlsplit(BASE).netloc else None)
    res = page.goto(BASE)
    assert "default-src 'none'" in res.headers['content-security-policy']
    page.evaluate('document.fonts.ready')
    return page


def width_check(p):
    broken = p.evaluate("""() => {
      const pages=[document.documentElement,...document.querySelectorAll('dialog[open]')]
      return pages.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.tagName,e.id,e.clientWidth,e.scrollWidth])
    }""")
    assert not broken, (p.url, broken)


def check_tour_and_rooms(p):
    p.wait_for_selector('#city.rendering canvas')
    assert not p.locator('html.still-only').count()
    positions = p.locator('.pins .triangle').bounding_box()
    p.click('#start')
    expect(p.locator('.tour h2')).to_have_text('Oak City Air')
    p.wait_for_timeout(720)
    assert p.locator('.pins .triangle').bounding_box() != positions
    p.click('.next')
    expect(p.locator('.tour h2')).to_have_text('Triangle Property Management')
    y = p.evaluate('scrollY')
    p.click('.enter')
    p.wait_for_selector('#workspace[open] .room-art.rendering')
    p.click('.room-art .spot:first-of-type')
    expect(p).to_have_url(BASE+'#case/repair/delayed/approval/triangle')
    expect(p.locator('.decision')).to_contain_text('old approval fails')
    expect(p.locator('#explorer .figures dd')).to_have_text(['$610', '0', '−$360'])
    p.click('.events a:last-child')
    expect(p.locator('.decision')).to_contain_text('One settlement')
    p.click('#explorer .segments a:first-child')
    expect(p.locator('.decision')).to_contain_text('One settlement')
    expect(p.locator('#explorer .figures dd')).to_have_text(['$600', '1', '−$350'])
    p.go_back()
    expect(p.locator('#explorer')).not_to_be_visible()
    expect(p.locator('#workspace')).to_be_visible()
    p.go_forward()
    expect(p).to_have_url(BASE+'#case/repair/normal/settle/triangle')
    expect(p.locator('.events [aria-current]')).to_contain_text('Reconcile payment')
    p.keyboard.press('Escape')
    p.click('.business-list [href="#room/relay"]')
    p.click('.resume')
    expect(p).to_have_url(BASE+'#case/repair/normal/settle/relay')
    p.click('#explorer .dismiss')
    for key in ['still','oak','triangle','relay']:
        p.click('.business-list [href="#room/'+key+'"]')
        p.wait_for_selector('.room-art.'+key+'.rendering')
        expect(p.locator('.room-art .spot')).to_have_count(2)
        for link in p.locator('.room-art .spot').all():
            path = link.get_attribute('href')
            link.click()
            expect(p).to_have_url(BASE+path)
            p.click('#explorer .dismiss')
            expect(p).to_have_url(BASE+'#room/'+key)
        width_check(p)
    p.click('.to-city')
    expect(p.locator('#workspace')).not_to_be_visible()
    expect(p.locator('.tour h2')).to_have_text('Triangle Property Management')
    assert abs(p.evaluate('scrollY')-y)<3
    p.click('.next')
    expect(p.locator('.tour h2')).to_have_text('RelayWorks')
    p.click('.next')
    expect(p.locator('.tour h2')).to_have_text('Stillwell')
    p.click('.next')
    expect(p).to_have_url(BASE+'#scenarios')
    p.wait_for_timeout(1100)
    expect(p.locator('.cases')).to_be_in_viewport()
    p.click('.bar .brand')
    p.wait_for_timeout(1300)
    expect(p.locator('.opening')).to_be_visible()
    print('PASS  WebGL, all destinations and objects, comparison, Back, Forward, resume and tour')


def check_keyboard(p):
    p.locator('.pins .triangle').focus()
    p.keyboard.press('Enter')
    expect(p.locator('#workspace')).to_be_visible()
    p.locator('.room-art .spot').first.focus()
    p.keyboard.press('Enter')
    expect(p.locator('#explorer')).to_be_visible()
    p.locator('#explorer .segments a').first.focus()
    p.keyboard.press('Enter')
    expect(p.locator('#explorer .segments a').first).to_be_focused()
    p.keyboard.press('Escape')
    expect(p.locator('#explorer')).not_to_be_visible()
    expect(p.locator('.room-art .spot').first).to_be_focused()
    p.keyboard.press('Escape')
    expect(p.locator('#workspace')).not_to_be_visible()
    expect(p.locator('.pins .triangle')).to_be_focused()
    print('PASS  keyboard selection, Escape and focus restoration')


def check_cases(p):
    p.click('.evidence-link')
    p.click('.case-select a:first-child')
    expect(p.locator('#explorer .figures dd')).to_have_text(['$1,560', '1, 1, 2', '0 of 3'])
    p.click('#explorer .segments a:last-child')
    p.click('.events a:last-child')
    expect(p.locator('#explorer .figures dd')).to_have_text(['$1,350', '4, 4, 4', '3 of 3'])
    expect(p.locator('.marker[aria-label="Repaired on day 4"]')).to_have_count(3)
    expect(p.locator('.decision')).to_contain_text('All three windows are missed')
    path=p.url
    p.click('.case-select a:last-child')
    frame=p.frame_locator('iframe')
    for i,label in enumerate(['Lost after reload', 'Retained after reload']):
        if i:
            p.click('#explorer .segments a:last-child')
        expect(frame.locator('p')).to_have_text('Take a walk after lunch.')
        frame.locator('button').click()
        expect(frame.locator('strong')).to_have_text(label)
        expect(frame.locator('p')).to_have_text('Take a walk after lunch.' if i else 'No saved notes')
        frame.locator('button').click()
        expect(frame.locator('strong')).to_have_text('Sample note · Saved')
    p.click('.case-select a:first-child')
    expect(p).to_have_url(path)
    p.reload()
    expect(p.locator('.decision h3')).to_have_text('Check renewals')
    expect(p.locator('#explorer .segments a[aria-current]')).to_have_text('Credit withdrawn')
    for index in range(3):
        p.locator('.case-select a').nth(index).click()
        for n in range(2):
            p.locator('#explorer .segments a').nth(n).click()
            for link in p.locator('.events a').all():
                expected=link.get_attribute('href')
                link.click()
                expect(p).to_have_url(BASE+expected)
                expect(p.locator('.decision dd')).to_have_count(5)
                assert all(p.locator('.decision dd').all_text_contents())
                width_check(p)
        p.click('.sources summary')
        expect(p.locator('.sources')).to_contain_text('.py')
    print('PASS  all 28 event paths, heat timeline, both save checks, selection and reload')


def check_touch(p):
    assert p.locator('canvas').count()==0
    p.tap('.menu')
    expect(p.locator('#nav')).to_be_visible()
    p.tap('nav a[href="#method"]')
    expect(p.locator('#nav')).not_to_be_visible()
    expect(p.locator('#mode')).to_contain_text('500 matched futures')
    for key in ['endurance','sprint','trajectory']:
        p.tap('[data-mode="'+key+'"]')
        expect(p.locator('#mode .'+key)).to_be_visible()
    p.tap('.bar .brand')
    p.tap('#start')
    p.tap('[data-step="3"]')
    p.tap('.enter')
    p.tap('.room-art .spot:first-of-type')
    expect(p.locator('#case-name')).to_have_text('Stillwell release')
    width_check(p)
    p.tap('.case-head .dismiss')
    p.tap('.to-city')
    p.tap('.end')
    p.tap('.opening a')
    expect(p).to_have_url(BASE+'#architecture')
    for i,name in enumerate(['Observation','Authorization','Recovery','Examination']):
        button=p.locator('.pipeline button').nth(i)
        button.tap()
        expect(button).to_have_attribute('aria-pressed','true')
        expect(button).to_contain_text(name)
        width_check(p)
    p.tap('.technical-link')
    expect(p.locator('.decision h3')).to_have_text('Reconcile payment')
    p.tap('.case-head .dismiss')
    for change in ['missing','stale','duplicate','edited','original']:
        p.select_option('#fault',change)
        expect(p.locator('#audit-result .invalid')).to_have_count(0 if change=='original' else 1)
        width_check(p)
    p.tap('.menu')
    p.tap('nav a[href="#readiness"]')
    p.locator('#readiness summary').last.tap()
    expect(p.locator('.digest')).to_be_visible()
    width_check(p)
    p.tap('.menu')
    p.tap('nav a[href="#scenarios"]')
    p.tap('.cases .heat')
    expect(p.locator('#case-name')).to_have_text('Raleigh heat wave')
    p.tap('.case-head .dismiss')
    expect(p.locator('.cases .heat')).to_be_in_viewport()
    assert p.locator('canvas').count()==0
    print('PASS  touch, menu, comparison modes and reduced motion')


def check_layouts(p):
    for w,h in [(320,640),(360,740),(390,844),(430,932),(667,375),(844,390),
                (768,1024),(820,820),(1024,768),(1280,720),(1440,900),(1920,1080)]:
        p.set_viewport_size({'width':w, 'height':h})
        p.goto(BASE)
        p.evaluate('document.fonts.ready')
        width_check(p)
        pins=p.locator('.pins .spot').evaluate_all(
            """els=>els.map(e=>{
              const r=e.getBoundingClientRect()
              return [r.left,r.right,r.top,r.bottom]
            })""")
        for i,(x0,x1,y0,y1) in enumerate(pins):
            assert 0<=x0 and x1<=w and 0<=y0 and y1<=h,(w,h,i,pins)
            for a,b,c,d in pins[:i]:
                assert x1<=a or x0>=b or y1<=c or y0>=d,(w,h,'overlap',pins)
        for key in ['oak','triangle','relay','still']:
            p.click('.pins .'+key)
            expect(p.locator('#workspace')).to_be_visible()
            width_check(p)
            p.click('.to-city')
            expect(p.locator('#workspace')).not_to_be_visible()
    print('PASS  12 screen sizes, hero markers and all room widths')


with sync_playwright() as pw:
    gl=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    desktop=new_page(gl,1280,800)
    check_tour_and_rooms(desktop)
    keyboard=new_page(gl,1280,800,reduced=True)
    check_keyboard(keyboard)
    mobile=new_page(gl,390,844,touch=True,reduced=True)
    check_touch(mobile)
    mobile.goto(BASE+'#mission')
    expect(mobile.locator('#mission-title')).to_contain_text('running several businesses')
    flow = mobile.locator('#heat-wave')
    expect(flow.locator('strong')).to_have_text(['90 min','1 of 3','90 min','0 min'])
    flow.get_by_role('button', name='Outsource · $72').tap()
    expect(flow.locator('strong')).to_have_text(['0 min','3 of 3','60 min','30 min'])
    flow.get_by_role('button', name='Keep in-house').tap()
    flow.locator('input').press('ArrowLeft')
    expect(flow.locator('strong')).to_have_text(['85 min','3 of 3','60 min','30 min'])
    expect(flow.locator('[role=status]')).to_contain_text('no repairs today')
    flow.locator('summary').tap()
    width_check(mobile)
    mobile.tap('#mission a')
    expect(mobile.locator('#good')).to_have_text('quote(cents=60000)')
    expect(mobile.locator('#badReason')).to_contain_text('$6.')
    width_check(mobile)
    expect(mobile.locator('#task')).to_contain_text('60,000 cents')
    mobile.tap('#next-entry')
    expect(mobile.locator('#situation')).to_contain_text('$42 above')
    expect(mobile.locator('#badReason')).to_contain_text('unresolved')
    mobile.tap('#previous')
    mobile.tap('#original summary')
    expect(mobile.locator('#payload')).to_have_text('Quote the requested cooling visit for USD 600.')
    mobile.select_option('#group', 'Daily packets')
    mobile.tap('#next-entry')
    expect(mobile.locator('#position')).to_contain_text('2 of 120')
    mobile.fill('#query','g9-018')
    expect(mobile.locator('#payload')).to_contain_text('temporary technician')
    expect(mobile.locator('#situation')).to_contain_text('$860.00')
    mobile.tap('#packet details:not(#original) summary')
    mobile.fill('#query','payroll')
    expect(mobile.locator('#guide-label')).to_contain_text('Triangle')
    width_check(mobile)
    mobile.fill('#query','absent-query')
    expect(mobile.locator('#packet')).to_be_hidden()
    with mobile.expect_download() as manifest:
        mobile.tap('#prompts a[download]')
    assert manifest.value.suggested_filename == 'prompts.json'
    print('PASS  prompt search, group filters, metadata and JSON download')
    mobile.goto(BASE)
    check_cases(mobile)
    check_layouts(keyboard)
    gl.close()
    still=pw.chromium.launch(channel='chrome',args=['--disable-webgl'])
    page=new_page(still,1024,768)
    page.wait_for_selector('html.still-only')
    page.goto(BASE+'#case/repair/delayed/settle/triangle')
    expect(page.locator('.decision')).to_contain_text('One settlement')
    page.click('.case-head .dismiss')
    expect(page.locator('.room-art .still-image')).to_be_visible()
    page.click('.to-city')
    page.click('.pins .oak')
    expect(page.locator('#room-name')).to_have_text('Oak City Air')
    assert page.locator('canvas').count()==0
    page.goto(BASE+'gen7.html')
    assert 'WORLDS / GEN7' in page.locator('header').inner_text().upper()
    with page.expect_download() as download:
        page.click('a[download]')
    assert download.value.suggested_filename == 'results.csv'
    still.close()
    print('PASS  no WebGL, direct link, archive and CSV download')
    assert not errors, errors
    print('PASS  same-origin assets, no script, network or content-policy errors')

