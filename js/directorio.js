(function () {
    "use strict";

    // Cada archivo es una categoría. Su botón está en index.html con el mismo data-archivo.
    const ARCHIVOS = [
        "datos/ciudades.json",
        "datos/universidades.json",
        "datos/tramites-nacionales.json",
        "datos/superintendencias.json",
        "datos/consumidor.json",
        "datos/empleo.json",
        "datos/aerolineas.json",
        "datos/emisoras.json"
    ];

    // Duración de la animación de cierre, en milisegundos
    const DURACION_SALIDA = 200;

    // Quien pide menos movimiento en su sistema no ve animaciones
    const movimientoReducido = window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : { matches: false };

    // Archivo cuyo panel está abierto ("" = ninguno)
    let activo = "";

    // Quita tildes y pasa a minúsculas, para buscar "bogota" y encontrar "Bogotá".
    function normalizar(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    // "datos/tramites-nacionales.json" -> "panel-tramites-nacionales"
    function idPanel(archivo) {
        return "panel-" + archivo.replace(/^datos\//, "").replace(/\.json$/, "");
    }

    function crearFavicon(host) {
        const img = document.createElement("img");
        img.className = "link-favicon";
        img.width = 16;
        img.height = 16;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.src = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=32";
        img.addEventListener("error", function () {
            if (!img.dataset.triedDDG) {
                img.dataset.triedDDG = "true";
                img.src = "https://icons.duckduckgo.com/ip3/" + encodeURIComponent(host) + ".ico";
            } else {
                img.style.display = "none";
            }
        });
        return img;
    }

    function crearItem(enlace) {
        const li = document.createElement("li");
        li.className = "dept-link-item";
        li.dataset.buscar = normalizar(enlace.nombre + " " + (enlace.descripcion || ""));

        const fila = document.createElement("div");
        fila.className = "dept-link-row";

        const a = document.createElement("a");
        a.className = "dept-link-anchor";
        a.href = enlace.url;
        a.textContent = enlace.nombre;

        if (enlace.tipo === "sitio") {
            let host = "";
            try {
                host = new URL(enlace.url).hostname;
            } catch (e) {}
            if (host) {
                fila.appendChild(crearFavicon(host));
            }
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        }
        // telefono e interno: sin favicon, se muestran solo con el nombre
        fila.appendChild(a);

        li.appendChild(fila);

        if (enlace.descripcion) {
            const desc = document.createElement("span");
            desc.className = "dept-link-desc";
            desc.textContent = enlace.descripcion;
            li.appendChild(desc);
        }

        return li;
    }

    // Foto y crédito de una ciudad: del JSON si lo trae, si no de CITY_META_DATA.
    function obtenerFoto(seccion) {
        if (seccion.imagen) {
            return { image: seccion.imagen, credit: seccion.credito || "" };
        }
        if (!seccion.id || seccion.id.indexOf("block-ciudad-") !== 0 || typeof CITY_META_DATA === "undefined") {
            return null;
        }
        const clave = seccion.id.replace("block-ciudad-", "");
        const meta = CITY_META_DATA[clave];
        return meta && meta.image ? { image: meta.image, credit: meta.credit || "" } : null;
    }

    function crearBloque(seccion) {
        const enlaces = seccion.enlaces || [];

        const bloque = document.createElement("section");
        bloque.className = "dept-category-block dir-seccion";
        if (seccion.id) {
            bloque.id = seccion.id;
        }
        bloque.dataset.titulo = normalizar(seccion.titulo);

        // Foto de la ciudad: dentro de su sección, antes del nombre
        const foto = obtenerFoto(seccion);
        if (foto) {
            const figura = document.createElement("figure");
            figura.className = "dir-foto";

            const img = document.createElement("img");
            img.src = foto.image;
            img.alt = "Vista de " + (seccion.titulo || "la ciudad");
            img.loading = "lazy";
            img.decoding = "async";
            figura.appendChild(img);

            if (foto.credit) {
                const pie = document.createElement("figcaption");
                pie.textContent = foto.credit;
                figura.appendChild(pie);
            }
            bloque.appendChild(figura);
        }

        const cabecera = document.createElement("div");
        cabecera.className = "dir-cabecera";

        const titulo = document.createElement("h3");
        titulo.className = "dept-category-title";
        titulo.textContent = seccion.titulo || "";

        cabecera.appendChild(titulo);
        bloque.appendChild(cabecera);

        const lista = document.createElement("ul");
        lista.className = "dept-links-list";
        enlaces.forEach(function (enlace) {
            lista.appendChild(crearItem(enlace));
        });
        bloque.appendChild(lista);

        return bloque;
    }

    function leerArchivo(ruta) {
        return fetch(ruta)
            .then(function (res) {
                if (!res.ok) {
                    throw new Error("HTTP " + res.status);
                }
                return res.json();
            })
            .catch(function (error) {
                console.error("[directorio] " + ruta + ":", error);
                return null;
            });
    }

    function irA(id) {
        const destino = document.getElementById(id);
        if (destino) {
            destino.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    // ---- Apertura y cierre de paneles ----

    // Cancela una animación de cierre en curso, si la hay
    function cancelarSalida(panel) {
        if (panel._salida) {
            panel._salida.cancel();
            panel._salida = null;
        }
    }

    // Muestra el panel. Si se estaba cerrando, la animación de cierre se cancela.
    function mostrarPanel(panel) {
        cancelarSalida(panel);
        panel.hidden = false;
    }

    // Oculta el panel con una animación corta de salida.
    // Al terminar, el panel queda con hidden = true.
    function ocultarPanel(panel) {
        if (panel.hidden || panel._salida) {
            return;
        }

        if (movimientoReducido.matches || typeof panel.animate !== "function") {
            panel.hidden = true;
            return;
        }

        const animacion = panel.animate(
            [
                { opacity: 1, transform: "none" },
                { opacity: 0, transform: "translateY(-6px)" }
            ],
            { duration: DURACION_SALIDA, easing: "ease-in", fill: "forwards" }
        );

        panel._salida = animacion;
        animacion.onfinish = function () {
            panel.hidden = true;
            panel._salida = null;
            // Quita el efecto final de la animación. Sin esto, el panel
            // quedaría con opacidad 0 al volver a abrirlo.
            animacion.cancel();
        };
    }

    // Decide qué paneles y botones se ven, según la búsqueda y la categoría abierta.
    function actualizarVista() {
        const input = document.getElementById("dirBuscar");
        const termino = input ? input.value : "";
        const q = normalizar(termino).trim();
        const contador = document.getElementById("dirContador");
        const vacio = document.getElementById("dirVacio");
        const cerrar = document.getElementById("panelCerrar");
        const conCoincidencias = new Set();
        let total = 0;

        document.querySelectorAll("#directorio .cat-panel").forEach(function (panel) {
            const archivo = panel.dataset.archivo;
            let visiblesPanel = 0;

            panel.querySelectorAll(".dir-seccion").forEach(function (bloque) {
                const coincideTitulo = q && bloque.dataset.titulo.indexOf(q) !== -1;
                let visiblesBloque = 0;

                bloque.querySelectorAll(".dept-link-item").forEach(function (li) {
                    const coincide = !q || coincideTitulo || li.dataset.buscar.indexOf(q) !== -1;
                    li.style.display = coincide ? "" : "none";
                    if (coincide) {
                        visiblesBloque++;
                    }
                });

                bloque.style.display = !q || visiblesBloque > 0 ? "" : "none";
                visiblesPanel += visiblesBloque;
            });

            if (q) {
                // Con búsqueda, el cambio es inmediato (sin animación)
                total += visiblesPanel;
                cancelarSalida(panel);
                panel.hidden = visiblesPanel === 0;
                if (visiblesPanel > 0) {
                    conCoincidencias.add(archivo);
                }
            } else if (archivo === activo) {
                // Sin búsqueda, solo se ve el panel de la categoría abierta
                mostrarPanel(panel);
            } else {
                ocultarPanel(panel);
            }
        });

        // Marca los botones de las categorías que se están mostrando
        document.querySelectorAll(".cat-btn").forEach(function (btn) {
            const archivo = btn.dataset.archivo;
            const abierto = q ? conCoincidencias.has(archivo) : archivo === activo;
            btn.setAttribute("aria-expanded", abierto ? "true" : "false");
            btn.classList.toggle("cat-btn-activo", abierto);
        });

        // El botón "Cerrar" solo aplica cuando hay una categoría abierta y no hay búsqueda
        if (cerrar) {
            cerrar.hidden = !activo || !!q;
        }

        if (contador) {
            contador.textContent = q
                ? total + (total === 1 ? " resultado" : " resultados")
                : "";
        }

        if (vacio) {
            vacio.hidden = !q || total > 0;
            vacio.textContent = "No encontramos nada para «" + termino.trim() + "». Prueba con el nombre de una ciudad o de una entidad.";
        }
    }

    // Abre o cierra la categoría tocada. Solo puede haber una abierta a la vez.
    function mostrarCategoria(archivo) {
        const anterior = activo;
        activo = activo === archivo ? "" : archivo;
        actualizarVista();

        if (activo) {
            const panel = document.getElementById(idPanel(activo));
            if (panel && !panel.hidden) {
                // Si había otra sección abierta, esperamos a que se cierre
                // para que el desplazamiento no quede desfasado.
                const esperar = anterior && anterior !== activo && !movimientoReducido.matches
                    ? DURACION_SALIDA
                    : 0;

                setTimeout(function () {
                    if (activo === archivo && !panel.hidden) {
                        panel.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                }, esperar);
            }
        }
    }

    // Cierra el panel abierto y devuelve el foco al botón de esa categoría.
    function cerrarCategoria() {
        if (!activo) {
            return;
        }
        const archivoCerrado = activo;
        activo = "";
        actualizarVista();

        const boton = document.querySelector('.cat-btn[data-archivo="' + archivoCerrado + '"]');
        if (boton) {
            boton.focus();
        }
    }

    function actualizarUrl(valor) {
        try {
            const url = new URL(window.location.href);
            if (valor.trim()) {
                url.searchParams.set("q", valor.trim());
            } else {
                url.searchParams.delete("q");
            }
            window.history.replaceState({}, "", url);
        } catch (e) {}
    }

    // Conecta los botones, el buscador, el botón "Cerrar" y los atajos de teclado.
    // Se ejecuta una sola vez, antes de cargar los datos.
    function montarControles() {
        document.querySelectorAll(".cat-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mostrarCategoria(btn.dataset.archivo);
            });
        });

        const cerrar = document.getElementById("panelCerrar");
        if (cerrar) {
            cerrar.addEventListener("click", cerrarCategoria);
        }

        const input = document.getElementById("dirBuscar");
        const boton = document.getElementById("dirBuscarBtn");

        if (boton) {
            boton.addEventListener("click", function () {
                irA("explora");
            });
        }

        // Esc cierra la categoría abierta (si el foco no está en el buscador,
        // que ya usa Esc para borrar su texto)
        document.addEventListener("keydown", function (e) {
            if (e.key !== "Escape" || !activo) {
                return;
            }
            const el = document.activeElement;
            if (el && el.tagName === "INPUT") {
                return;
            }
            cerrarCategoria();
        });

        if (input) {
            let temporizador = null;
            input.addEventListener("input", function () {
                clearTimeout(temporizador);
                temporizador = setTimeout(function () {
                    actualizarVista();
                    actualizarUrl(input.value);
                }, 150);
            });

            // Atajo: "/" enfoca el buscador (salvo que ya se esté escribiendo)
            document.addEventListener("keydown", function (e) {
                if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) {
                    return;
                }
                const el = document.activeElement;
                if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) {
                    return;
                }
                e.preventDefault();
                input.focus();
            });

            // Búsqueda inicial desde la URL (?q=...)
            const inicial = new URLSearchParams(window.location.search).get("q") || "";
            if (inicial) {
                input.value = inicial;
            }
        }
    }

    function cargarDirectorio() {
        const contenedor = document.getElementById("directorio");
        if (!contenedor) {
            return;
        }

        Promise.all(ARCHIVOS.map(leerArchivo)).then(function (resultados) {
            let cargados = 0;

            resultados.forEach(function (datos, i) {
                if (!datos) {
                    return;
                }

                const archivo = ARCHIVOS[i];
                const secciones = Array.isArray(datos) ? datos : [datos];

                // Varias secciones (ciudades) van en cuadrícula.
                // Una sola sección va en una lista de dos columnas (ver index.css).
                const panel = document.createElement("div");
                panel.className = "cat-panel " + (secciones.length > 1 ? "cat-panel-grid" : "cat-panel-lista");
                panel.id = idPanel(archivo);
                panel.dataset.archivo = archivo;
                panel.hidden = true;

                secciones.forEach(function (seccion) {
                    panel.appendChild(crearBloque(seccion));
                });

                contenedor.appendChild(panel);
                cargados++;
            });

            if (cargados === 0) {
                const aviso = document.getElementById("dirVacio");
                if (aviso) {
                    aviso.hidden = false;
                    aviso.textContent = "No pudimos cargar el directorio. Intenta de nuevo en unos minutos.";
                }
                return;
            }

            // Activa solo los botones cuyo panel se pudo cargar
            document.querySelectorAll(".cat-btn").forEach(function (btn) {
                btn.disabled = !document.getElementById(idPanel(btn.dataset.archivo));
            });

            actualizarVista();
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        montarControles();
        cargarDirectorio();
    });
})();