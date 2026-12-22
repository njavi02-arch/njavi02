"""Modelo del fondo único de Matcha Premium. No se conecta a Shopify ni cambia existencias.

Reproduce la propuesta: un componente de 10 g y un componente por envase, y cada formato declarado como
paquete fijo de esos componentes. Un pedido entra entero o no entra."""
import random, sqlite3, tempfile, threading, os

UNIDAD = 10
FORMATOS = {'30 g': 30, '100 g': 100, '250 g': 250, '500 g': 500, '1 kg': 1000}


class Fondo:
    def __init__(self, ruta, gramos, envases):
        self.ruta = ruta
        with self.abrir() as c:
            c.executescript('CREATE TABLE stock(id TEXT PRIMARY KEY, n INT NOT NULL CHECK(n>=0));'
                            'CREATE TABLE mov(pedido TEXT, id TEXT, n INT, tipo TEXT, lote TEXT, UNIQUE(pedido,id,tipo));')
            c.execute('INSERT INTO stock VALUES("matcha",?)', (gramos // UNIDAD,))
            c.executemany('INSERT INTO stock VALUES(?,?)', envases.items())

    def abrir(self):
        return sqlite3.connect(self.ruta, timeout=30, isolation_level='IMMEDIATE')

    @staticmethod
    def componentes(lineas):
        total = {}
        for formato, n in lineas.items():
            total['matcha'] = total.get('matcha', 0) + FORMATOS[formato] // UNIDAD * n
            total[formato] = total.get(formato, 0) + n
        return total

    def salir(self, pedido, comp, tipo='venta', lote='RS-01'):
        """Descuenta todo o nada. Repetir el mismo aviso no descuenta dos veces."""
        c = self.abrir()
        try:
            c.execute('BEGIN IMMEDIATE')
            for k, n in comp.items():
                c.execute('INSERT INTO mov VALUES(?,?,?,?,?)', (pedido, k, -n, tipo, lote))
                c.execute('UPDATE stock SET n=n-? WHERE id=?', (n, k))
            c.commit()
            return True
        except sqlite3.IntegrityError:
            c.rollback()
            return False
        finally:
            c.close()

    def vender(self, pedido, lineas):
        return self.salir(pedido, self.componentes(lineas))

    def cancelar(self, pedido):
        c = self.abrir()
        try:
            c.execute('BEGIN IMMEDIATE')
            for k, n, lote in c.execute('SELECT id,n,lote FROM mov WHERE pedido=? AND tipo="venta"', (pedido,)).fetchall():
                c.execute('INSERT INTO mov VALUES(?,?,?,"cancelación",?)', (pedido, k, -n, lote))
                c.execute('UPDATE stock SET n=n+? WHERE id=?', (-n, k))
            c.commit()
            return True
        except sqlite3.IntegrityError:
            c.rollback()
            return False
        finally:
            c.close()

    def stock(self):
        with self.abrir() as c:
            return dict(c.execute('SELECT id,n FROM stock'))

    def disponible(self, formato):
        s = self.stock()
        return min(s['matcha'] * UNIDAD // FORMATOS[formato], s[formato])


def pruebas():
    n = 0
    def ok(cond, texto):
        nonlocal n
        n += 1
        assert cond, texto
        print('correcto:', texto)
    lleno = {f: 10000 for f in FORMATOS}
    with tempfile.TemporaryDirectory() as d:
        nuevo = lambda g=50000, e=lleno: Fondo(os.path.join(d, f'{random.random()}.db'), g, e)
        f = nuevo()
        ok([f.disponible(k) for k in FORMATOS] == [1666, 500, 200, 100, 50], '50 kg dan 1.666, 500, 200, 100 o 50 unidades, nunca a la vez')
        f.vender('a', {'1 kg': 10})
        ok([f.disponible(k) for k in FORMATOS] == [1333, 400, 160, 80, 40], 'vender 10 kg baja todos los formatos')
        f.vender('a', {'1 kg': 10})
        ok(f.disponible('1 kg') == 40, 'un aviso repetido no descuenta dos veces')
        f.cancelar('a'); f.cancelar('a')
        ok(f.stock()['matcha'] == 5000, 'cancelar devuelve los gramos una sola vez')
        ok(not f.vender('b', {'1 kg': 40, '500 g': 21}) and f.stock()['matcha'] == 5000, 'un pedido mixto que no cabe no descuenta nada')
        ok(f.salir('merma-1', {'matcha': 25}, 'merma') and f.disponible('1 kg') == 49, 'la merma de 250 g deja 49 bolsas de 1 kg')
        ok(f.salir('reserva-pro', {'matcha': 1000}, 'reserva') and f.disponible('1 kg') == 39, 'reservar 10 kg para profesional los retira de la venta')
        f = nuevo(e={**lleno, '100 g': 3})
        ok(f.disponible('100 g') == 3 and not f.vender('c', {'100 g': 4}), 'sin envase no se vende, aunque quede matcha')
        f = nuevo(5000)
        res = []
        hilos = [threading.Thread(target=lambda i=i: res.append(f.vender(f'p{i}', {random.choice(list(FORMATOS)): random.randint(1, 3)}))) for i in range(200)]
        [h.start() for h in hilos]; [h.join() for h in hilos]
        with f.abrir() as c:
            salida = -c.execute('SELECT SUM(n) FROM mov WHERE id="matcha"').fetchone()[0]
        ok(f.stock()['matcha'] >= 0 and salida + f.stock()['matcha'] == 500 and not all(res), f'200 compras a la vez sobre 5 kg: {sum(res)} entran, {len(res) - sum(res)} se rechazan y nunca baja de cero')
        with f.abrir() as c:
            ok(c.execute('SELECT COUNT(*) FROM mov WHERE lote IS NULL').fetchone()[0] == 0, 'cada salida conserva su lote')
    print(n, 'comprobaciones, 0 fallos')


if __name__ == '__main__':
    pruebas()
