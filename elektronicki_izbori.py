from secrets import randbelow

# Edukacijski parametri ciklicke podgrupe reda q
p, q, g = 467, 233, 4
x = 1 + randbelow(q - 1)
h = pow(g, x, p)


def sifriraj(m):
    if not 0 <= m < q:
        raise ValueError('Vrijednost izvan prostora otvorenih tekstova.')
    r = 1 + randbelow(q - 1)
    c1 = pow(g, r, p)
    c2 = pow(g, m, p) * pow(h, r, p) % p
    return c1, c2


def pomnozi(c, d):
    return c[0] * d[0] % p, c[1] * d[1] % p


def desifriraj(c, granica):
    c1, c2 = c
    M = c2 * pow(pow(c1, x, p), -1, p) % p
    # Ograniceni diskretni logaritam
    potencija = 1
    for m in range(granica + 1):
        if potencija == M:
            return m
        potencija = potencija * g % p
    raise ValueError('Rezultat je izvan dopustenog intervala.')


def prebroji(sifrati):
    n = len(sifrati)
    if not 0 < n < q:
        raise ValueError('Broj biraca mora biti manji od q.')
    rezultat = []
    for stupac in zip(*sifrati):
        produkt = (1, 1)
        for c in stupac:
            produkt = pomnozi(produkt, c)
        rezultat.append(desifriraj(produkt, n))
    return rezultat


def simuliraj(naziv, glasovi):
    print('\n' + naziv)
    sifrati = [[sifriraj(m) for m in red] for red in glasovi]
    obicni = [sum(stupac) for stupac in zip(*glasovi)]
    homomorfni = prebroji(sifrati)
    print('Prvi sifrirani listic:', sifrati[0])
    print('Obicno prebrojavanje:', obicni)
    print('Homomorfno prebrojavanje:', homomorfni)
    assert obicni == homomorfni
    print('Ukupan broj glasova:', sum(homomorfni))
    print('Broj biraca:', len(glasovi))
    # Kontrola otvorenih tekstova samo za potrebe simulacije
    valjani = all(all(m in (0, 1) for m in red) and sum(red) == 1
                  for red in glasovi)
    print('Svi listici valjani:', valjani)


if __name__ == '__main__':
    glasovi = [[1, 0, 0], [0, 1, 0], [1, 0, 0],
               [0, 0, 1], [1, 0, 0]]
    simuliraj('1. Regularni izbori', glasovi)

    nevaljani = [red.copy() for red in glasovi]
    nevaljani[0] = [1, 1, 0]
    nevaljani[1] = [0, 0, 0]
    simuliraj('2. Izbori s nevaljanim listicima', nevaljani)
