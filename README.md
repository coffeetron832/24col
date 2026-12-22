# 24col: directorio digital de Colombia 🇨🇴

Encuentra en segundos los sitios y servicios que necesitas; enlaces a trámites, entidades, universidades, aerolíneas, emisoras y servicios del país.

> **Aviso:** 24col no es un sitio oficial del Gobierno de Colombia y no está afiliado a las entidades, empresas o universidades que aparecen en el directorio. Los enlaces son de referencia. Verifica siempre la dirección antes de compartir datos personales o hacer un pago.

## Agregar o corregir un enlace

```
Cada archivo de `datos/` es una categoría. Cada categoría tiene una o más secciones, y cada sección tiene una lista de enlaces:

```json
{
  "id": "block-ejemplo",
  "titulo": "Nombre de la sección",
  "enlaces": [
    {
      "tipo": "sitio",
      "nombre": "Nombre del enlace",
      "url": "https://www.ejemplo.gov.co",
      "descripcion": "Descripción breve"
    }
  ]
}
```

- `tipo` puede ser `sitio`, `telefono` o `interno`.
- Usa solo entidades oficiales o empresas reconocidas, con direcciones `https`.
- No repitas enlaces dentro de la misma categoría.
- Para una ciudad, puedes agregar `imagen` y `credito` en la sección del JSON.

Para proponer un cambio: haz un fork, edita el archivo, abre un pull request y explica de dónde sacaste la información.

## Reportar problemas

Abre un *issue* si un enlace está caído, si una dirección no es oficial o si encuentras un error en el contenido.

## Licencia

- **Código** (HTML, CSS y JavaScript): [MIT](LICENSE).
- **Datos y textos** (`datos/` y el contenido de las páginas): [CC BY 4.0](LICENSE-CONTENIDO).
- **Fotos** (`img/`): cada una conserva su licencia y su autor, detallados en [img/CREDITOS.md](img/CREDITOS.md).
