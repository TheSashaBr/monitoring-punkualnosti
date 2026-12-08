# Сборка общей базы и классов логики: используется и страницей (gen4), и тестами (mk_test)
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen as G
import gen2 as G2

JS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js')
INFLATE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vendor', 'inflate.min.js')   # fflate (MIT), только распаковка zlib


def rd(name):
    return open(os.path.join(JS, name), encoding='utf-8').read()


def prelude(embed=True):
    if not embed:   # данные придут с сервера: только распаковщик и разбор
        return open(INFLATE, encoding='utf-8').read().strip() + '\n' + rd('raildb.js')
    api = os.environ.get('RAIL_FROM_API')
    if api:   # данные из работающего API: проверка, что база отдаёт то же самое
        import urllib.request, base64
        import getpass
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *args):
                return None
        client = urllib.request.build_opener(NoRedirect())
        def read_resource(path):
            password = getpass.getpass('Пароль API для ' + path + ': ')
            request = urllib.request.Request(api.rstrip('/') + path, headers={'Authorization': 'Bearer ' + password})
            with client.open(request) as response:
                return response.read()
        D = json.loads(read_resource('/meta'))
        D['z'] = base64.b64encode(read_resource('/pack.bin')).decode()
    else:
        D = json.load(open(os.environ['PACK_JSON'], encoding='utf-8'))  # для сборки одного файла: RAIL_FROM_API=http://сервер/api или PACK_JSON
        D['causeShort'] = [G2.CAUSE_SHORT.get(c, c) for c in D['causes']]
        D['types'] = [G.short_type(t) for t in D['types']]
    data = json.dumps(D, ensure_ascii=False, separators=(',', ':'))
    assert '</' not in data and '<!--' not in data
    return open(INFLATE, encoding='utf-8').read().strip() + '\nconst RAIL = ' + data + ';\n' + rd('raildb.js')


def logic(name, cls, shared_patch=None, src_patch=None):
    src, shared = rd(name), rd('shared.js')
    if shared_patch:
        shared = shared_patch(shared)
    if src_patch:
        src = src_patch(src)
    assert src.count('/*SHARED*/') == 1 and src.count('class Component extends DCLogic') == 1 and '/*DATA*/' not in src
    return src.replace('/*SHARED*/', shared).replace('class Component extends DCLogic', 'class %s extends DCLogic' % cls)
