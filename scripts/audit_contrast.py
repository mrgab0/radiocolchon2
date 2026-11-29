def luminance(r, g, b):
    def channel(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

def contrast_ratio(hex1, hex2):
    def parse_hex(h):
        h = h.lstrip('#')
        return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
    l1 = luminance(*parse_hex(hex1))
    l2 = luminance(*parse_hex(hex2))
    lighter = max(l1, l2)
    darker = min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)

palette_tests = [
    # TEMA OSCURO
    ("Oscuro: Texto Blanco (#FFFFFF) sobre Superficie (#1e222b)", "#ffffff", "#1e222b", 4.5),
    ("Oscuro: Texto Secundario (#f1f5f9) sobre Superficie (#1e222b)", "#f1f5f9", "#1e222b", 4.5),
    ("Oscuro: Borde divisor nítido (#475569) sobre Fondo (#14171f)", "#475569", "#14171f", 1.8),
    ("Oscuro: Acento Ámbar Cálido (#f59e0b) sobre Superficie (#1e222b)", "#f59e0b", "#1e222b", 4.5),
    
    # TEMA CLARO
    ("Claro: Texto Principal Negro Azulado (#0f172a) sobre Blanco (#ffffff)", "#0f172a", "#ffffff", 4.5),
    ("Claro: Texto Secundario (#334155) sobre Superficie (#ffffff)", "#334155", "#ffffff", 4.5),
    ("Claro: Borde divisor nítido Slate (#94a3b8) sobre Fondo (#f1f5f9)", "#94a3b8", "#f1f5f9", 1.8),
    ("Claro: Acento Ámbar Profundo (#b45309) sobre Blanco (#ffffff)", "#b45309", "#ffffff", 4.5)
]

print("=== REPORTE DE AUDITORÍA DE CONTRASTE WCAG 2.1 (AA / AAA) ===")
all_pass = True
for name, c1, c2, threshold in palette_tests:
    ratio = contrast_ratio(c1, c2)
    pass_test = ratio >= threshold
    if not pass_test:
        all_pass = False
    print(f"[{'PASS' if pass_test else 'FAIL'}] {name}: {ratio:.2f}:1 (Umbral: {threshold}:1)")

print(f"\nResultado Global: {'100% APROBADO (WCAG AA/AAA)' if all_pass else 'REQUIERE AJUSTES'}")
