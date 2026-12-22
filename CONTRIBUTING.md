# Cómo contribuir a 24col 🇨🇴

Gracias por ayudar a mantener el directorio al día. Este documento explica qué aceptamos y cómo proponer cambios.

## Qué aceptamos ✅

- Enlaces a entidades del Estado, empresas de servicios públicos, bancos, universidades, aerolíneas, emisoras y empresas reconocidas.
- Correcciones de nombres, descripciones o direcciones que hayan cambiado.
- Enlaces que se hayan dado de baja, para retirarlos.
- Nuevas ciudades, con su sección y su foto.

❌ No aceptamos:

- Sitios de intermediarios que cobren por trámites que son gratuitos en la entidad oficial.
- Enlaces a sitios con publicidad engañosa, contenido ilegal o descargas de software no verificado.
- Direcciones que no usen `https`, salvo que la entidad no tenga otra opción y se justifique en el pull request.
- Datos personales de cualquier persona.

## Requisitos de un enlace

- La dirección debe ser la del sitio oficial o de la entidad, no de un buscador ni de un agregador.
- El nombre debe ser claro y la descripción breve, neutral y sin lenguaje publicitario.
- No repitas un enlace dentro de la misma categoría.
- Si el enlace redirige a otro dominio, usa la dirección final.

## Formato de los archivos

Cada archivo de `datos/` es una categoría. Puede tener una sola sección o varias (como en `ciudades.json`).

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

- `id`: identificador único en el archivo. Para ciudades usa el formato `block-ciudad-<nombre>`.
- `tipo`: `sitio`, `telefono` o `interno`. Solo los `sitio` se verifican automáticamente.
- `imagen` y `credito` (opcionales): solo para secciones de ciudades.

Antes de enviar tu cambio, revisa que el JSON sea válido. Un editor como VS Code lo marca si hay errores de sintaxis.

## Cómo proponer un cambio

1. Haz un fork del repositorio.
2. Crea una rama con un nombre claro, por ejemplo `corregir-enlace-acueducto-cali`.
3. Haz el cambio y prueba la página en local con `python3 -m http.server 8000`.
4. Abre un pull request y completa la descripción:
   - **Qué cambia:** enlace nuevo, corregido o retirado.
   - **Fuente:** el sitio oficial o documento donde verificaste el dato.
   - **Fecha de verificación:** cuándo revisaste el enlace.
5. Una persona del equipo revisará el cambio. Puede pedir ajustes antes de aprobarlo.

## Cambios en el código

- Usa HTML, CSS y JavaScript sin frameworks ni pasos de compilación.
- Mantén el estilo de los archivos existentes: indentación de cuatro espacios y comentarios en español.
- Si agregas un recurso externo (fuente, script, imagen de otro dominio), revisa primero la política de seguridad (`Content-Security-Policy`) de `index.html` y discútelo en un *issue*.
- Prueba en escritorio y en teléfono antes de enviar el cambio.

## Reportar un problema

- **Enlace caído, dirección que cambió o error en el contenido:** abre un *issue* con el enlace y lo que observaste.
- **Posible fraude o suplantación:** abre un *issue* con el título "URGENTE: posible fraude" y describe qué viste. Lo revisaremos lo antes posible y retiraremos el enlace si es necesario.

## Licencia de las contribuciones

Al enviar un cambio aceptas que se publique bajo las mismas licencias del proyecto: [MIT](LICENSE) para el código y [CC BY 4.0](LICENSE-CONTENIDO) para los datos y textos. Si aportas una fotografía, debe cumplir las condiciones de [img/CREDITOS.md](img/CREDITOS.md).
