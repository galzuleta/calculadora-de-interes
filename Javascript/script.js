document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const capitalInput = document.getElementById('capital');
    const tasaInput = document.getElementById('tasa');
    const tasaUnidadSelect = document.getElementById('tasaUnidad');
    const tiempoInput = document.getElementById('tiempo');
    const tiempoUnidadSelect = document.getElementById('tiempoUnidad');
    const interesInput = document.getElementById('interes');
    const montoInput = document.getElementById('monto');
    const respuestaInput = document.getElementById('respuestaUsuario');
    const unidadRespuesta = document.getElementById('unidadRespuesta');
    const incognitaNombre = document.getElementById('incognitaNombre');
    const selectIncognita = document.getElementById('selectIncognita');
    const selectFormula = document.getElementById('selectFormula');
    const evaluarBtn = document.getElementById('evaluarBtn');
    const calcularBtn = document.getElementById('calcularBtn');
    const limpiarBtn = document.getElementById('limpiarBtn');
    const resultadoDiv = document.getElementById('resultado');
    const btnEjemplos = document.querySelectorAll('.btn[data-ejemplo]');
    const navItems = document.querySelectorAll('.nav-item');

    // Elementos para fórmulas
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const formulaSelect = document.getElementById('formulaSelect');
    const formulaWrite = document.getElementById('formulaWrite');
    const writeFormulaInput = document.getElementById('writeFormula');

    let incognitaActual = 'C';
    let formulaMode = 'select';

    // Nombres y unidades
    const nombresVariables = {
        'C': 'Capital (C)', 
        'i': 'Tasa de interés (i)', 
        'n': 'Tiempo (n)',
        'I': 'Interés Simple (I)', 
        'M': 'Monto Total (M)'
    };

    const unidadesRespuesta = {
        'C': '$', 'i': '%', 'n': 'años', 'I': '$', 'M': '$'
    };

    // Fórmulas correctas
    const formulasCorrectas = {
        'C': {
            'I': 'C = I / (i * n)',
            'M': 'C = M / (1 + i * n)'
        },
        'i': {
            'I': 'i = I / (C * n)',
            'M': 'i = (M / C - 1) / n'
        },
        'n': {
            'I': 'n = I / (C * i)',
            'M': 'n = (M / C - 1) / i'
        },
        'I': 'I = C * i * n',
        'M': 'M = C * (1 + i * n)'
    };

    // Función para cambiar modo de fórmula
    function cambiarModoFormula(modo) {
        formulaMode = modo;
        
        // Actualizar botones visualmente
        toggleBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.mode === modo) {
                btn.classList.add('active');
            }
        });
        
        // Controlar visibilidad de las secciones
        if (modo === 'select') {
            formulaSelect.style.display = 'block';
            formulaWrite.style.display = 'none';
            actualizarFormulaSugerida();
        } else {
            formulaSelect.style.display = 'none';
            formulaWrite.style.display = 'block';
        }
    }

    // Función para obtener fórmula correcta
    function obtenerFormulaCorrecta() {
        const tieneMonto = montoInput.value && parseFloat(montoInput.value) > 0;
        
        switch(incognitaActual) {
            case 'C':
                return tieneMonto ? formulasCorrectas.C.M : formulasCorrectas.C.I;
            case 'i':
                return tieneMonto ? formulasCorrectas.i.M : formulasCorrectas.i.I;
            case 'n':
                return tieneMonto ? formulasCorrectas.n.M : formulasCorrectas.n.I;
            case 'I':
                return formulasCorrectas.I;
            case 'M':
                return formulasCorrectas.M;
            default:
                return 'I = C * i * n';
        }
    }

    // Función para limpiar campos
    function limpiarCampos() {
        [capitalInput, tasaInput, tiempoInput, interesInput, montoInput, respuestaInput].forEach(input => {
            input.value = '';
            input.style.borderColor = '';
        });
        
        selectIncognita.value = 'C';
        selectFormula.value = 'I = C * i * n';
        incognitaActual = 'C';
        tasaUnidadSelect.value = 'anual';
        tiempoUnidadSelect.value = 'anios';
        
        actualizarInterfaz();
        resultadoDiv.textContent = 'Completa 3 campos para calcular';
        resultadoDiv.className = 'resultado';
        
        cambiarModoFormula('select');
    }

    // Contar campos llenos con valores válidos (mayor a 0)
    function contarCamposLlenos() {
        const campos = [capitalInput, tasaInput, tiempoInput, interesInput, montoInput];
        return campos.filter(campo => {
            const valor = parseFloat(campo.value);
            return !isNaN(valor) && valor > 0;
        }).length;
    }

    // Validar campo numérico (debe ser número positivo mayor a 0)
    function validarCampo(input) {
        if (input.value && input.value !== '') {
            const valor = parseFloat(input.value);
            if (isNaN(valor) || valor <= 0) {
                input.style.borderColor = '#e74c3c';
                return false;
            }
            input.style.borderColor = '#27ae60';
            return true;
        }
        input.style.borderColor = '';
        return true;
    }

    // Convertir tasas a anual
    function convertirTasaAnual(tasa, unidad) {
        switch (unidad) {
            case 'mensual': return tasa * 12;
            case 'trimestral': return tasa * 4;
            case 'semestral': return tasa * 2;
            default: return tasa;
        }
    }

    // Convertir tiempo a años
    function convertirTiempoAnios(tiempo, unidad) {
        switch (unidad) {
            case 'meses': return tiempo / 12;
            case 'trimestres': return tiempo / 4;
            case 'semestres': return tiempo / 2;
            default: return tiempo;
        }
    }

    // Actualizar interfaz
    function actualizarInterfaz() {
        incognitaNombre.textContent = nombresVariables[incognitaActual];
        unidadRespuesta.textContent = unidadesRespuesta[incognitaActual];
        
        // Validar todos los campos
        [capitalInput, tasaInput, tiempoInput, interesInput, montoInput].forEach(validarCampo);
        
        // Calcular automáticamente si hay suficientes datos
        if (contarCamposLlenos() >= 3) {
            calcularValoresAutomaticos();
        }
        
        // Actualizar fórmula sugerida solo en modo selección
        if (formulaMode === 'select') {
            actualizarFormulaSugerida();
        }
    }

    // Calcular valores automáticamente
    function calcularValoresAutomaticos() {
        const C = capitalInput.value ? parseFloat(capitalInput.value) : null;
        const tasaPorcentaje = tasaInput.value ? convertirTasaAnual(
            parseFloat(tasaInput.value), 
            tasaUnidadSelect.value
        ) : null;
        const i = tasaPorcentaje ? tasaPorcentaje / 100 : null;
        const n = tiempoInput.value ? convertirTiempoAnios(
            parseFloat(tiempoInput.value),
            tiempoUnidadSelect.value
        ) : null;
        const I = interesInput.value ? parseFloat(interesInput.value) : null;
        const M = montoInput.value ? parseFloat(montoInput.value) : null;

        // Solo calcular si los valores son válidos (mayor a 0)
        const C_valido = C && C > 0;
        const i_valido = i && i > 0;
        const n_valido = n && n > 0;
        const I_valido = I && I > 0;
        const M_valido = M && M > 0;

        // Calcular I si hay C, i, n válidos
        if (C_valido && i_valido && n_valido && !I_valido && incognitaActual !== 'I') {
            interesInput.value = (C * i * n).toFixed(2);
        }

        // Calcular M si hay C, i, n válidos
        if (C_valido && i_valido && n_valido && !M_valido && incognitaActual !== 'M') {
            montoInput.value = (C * (1 + i * n)).toFixed(2);
        }

        // Calcular M si hay C e I válidos
        if (C_valido && I_valido && !M_valido && incognitaActual !== 'M') {
            montoInput.value = (C + I).toFixed(2);
        }

        // Calcular I si hay C y M válidos
        if (C_valido && M_valido && !I_valido && incognitaActual !== 'I') {
            interesInput.value = (M - C).toFixed(2);
        }
    }

    // Actualizar fórmula sugerida
    function actualizarFormulaSugerida() {
        selectFormula.value = obtenerFormulaCorrecta();
    }

    // Validar campos (3 campos llenos con valores > 0)
    function validarCampos() {
        const camposLlenos = contarCamposLlenos();
        
        if (camposLlenos < 3) {
            return {
                valido: false,
                mensaje: `Debes completar al menos 3 campos con valores mayores a cero.`
            };
        }

        // Verificar que todos los campos llenos sean válidos
        const campos = [capitalInput, tasaInput, tiempoInput, interesInput, montoInput];
        for (let campo of campos) {
            if (campo.value && !validarCampo(campo)) {
                return {
                    valido: false,
                    mensaje: 'Todos los valores deben ser números positivos mayores a cero.'
                };
            }
        }

        return { valido: true };
    }

    // Validar fórmula escrita (SOLO en modo escribir)
    function validarFormulaEscrita() {
        if (formulaMode === 'write') {
            const formula = writeFormulaInput.value.trim();
            if (!formula) {
                return {
                    valido: false,
                    mensaje: 'Debes escribir una fórmula en el campo "Escribe tu fórmula"'
                };
            }
        }
        return { valido: true };
    }

    // Calcular el valor real
    function calcularValorReal() {
        const C = capitalInput.value ? parseFloat(capitalInput.value) : 0;
        const tasaPorcentaje = tasaInput.value ? convertirTasaAnual(
            parseFloat(tasaInput.value), 
            tasaUnidadSelect.value
        ) : 0;
        const i = tasaPorcentaje / 100;
        const n = tiempoInput.value ? convertirTiempoAnios(
            parseFloat(tiempoInput.value),
            tiempoUnidadSelect.value
        ) : 0;
        const I = interesInput.value ? parseFloat(interesInput.value) : 0;
        const M = montoInput.value ? parseFloat(montoInput.value) : 0;

        let resultado = 0;
        let formulaUsada = obtenerFormulaCorrecta();

        switch (incognitaActual) {
            case 'C':
                resultado = M > 0 ? M / (1 + i * n) : I / (i * n);
                break;
            case 'i':
                resultado = M > 0 ? ((M / C) - 1) / n : I / (C * n);
                resultado *= 100;
                break;
            case 'n':
                resultado = M > 0 ? ((M / C) - 1) / i : I / (C * i);
                break;
            case 'I':
                resultado = C * i * n;
                break;
            case 'M':
                resultado = C * (1 + i * n);
                break;
        }

        return { resultado, formulaUsada };
    }

    // Función para evaluar respuesta - SIN VALIDACIÓN DE FÓRMULA EN MODO SELECCIÓN
    function evaluarRespuesta() {
        // Validar campos numéricos
        const validacionCampos = validarCampos();
        if (!validacionCampos.valido) {
            resultadoDiv.textContent = validacionCampos.mensaje;
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }

        // Validar fórmula escrita SOLO en modo escribir
        if (formulaMode === 'write') {
            const validacionFormula = validarFormulaEscrita();
            if (!validacionFormula.valido) {
                resultadoDiv.textContent = validacionFormula.mensaje;
                resultadoDiv.className = 'resultado incorrecto';
                return;
            }
        }

        // Validar respuesta del usuario
        const respuestaUsuario = respuestaInput.value ? parseFloat(respuestaInput.value) : null;
        
        if (respuestaUsuario === null) {
            resultadoDiv.textContent = 'Ingresa tu resultado para evaluar';
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }

        // Validar que la respuesta sea positiva
        if (respuestaUsuario <= 0) {
            resultadoDiv.textContent = 'Tu respuesta debe ser un número mayor a cero';
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }

        // Calcular valor real
        const { resultado: valorReal, formulaUsada } = calcularValorReal();
        
        const tolerancia = 0.01;
        const diferencia = Math.abs(respuestaUsuario - valorReal);
        const esCorrecto = diferencia <= (Math.abs(valorReal) * tolerancia);

        if (esCorrecto) {
            resultadoDiv.innerHTML = `
                <strong>¡Correcto! 🎉 Tu respuesta es acertada.</strong>
                <div class="formula-display">${formulaUsada} = ${valorReal.toFixed(2)}</div>
            `;
            resultadoDiv.className = 'resultado correcto';
        } else {
            resultadoDiv.innerHTML = `
                <strong>Incorrecto</strong>
                <div class="formula-display">
                    El resultado correcto (${nombresVariables[incognitaActual]}): ${valorReal.toFixed(2)}<br>
                    Tu respuesta: ${respuestaUsuario.toFixed(2)}<br><br>
                    <strong>La fórmula correcta es:</strong><br>
                    ${formulaUsada}
                </div>
            `;
            resultadoDiv.className = 'resultado incorrecto';
        }
    }

    // Función para mostrar solución
    function mostrarSolucion() {
        const validacion = validarCampos();
        if (!validacion.valido) {
            resultadoDiv.textContent = validacion.mensaje;
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }

        const { resultado: valorReal, formulaUsada } = calcularValorReal();
        
        resultadoDiv.innerHTML = `
            <strong>Solución: ${nombresVariables[incognitaActual]} = ${valorReal.toFixed(2)}</strong>
            <div class="formula-display">${formulaUsada}</div>
            <p><small>Puedes seguir evaluando tu respuesta</small></p>
        `;
        resultadoDiv.className = 'resultado correcto';
        
        respuestaInput.value = valorReal.toFixed(2);
    }

    // Ejemplos predefinidos
    function cargarEjemplo(tipo) {
        limpiarCampos();
        
        switch (tipo) {
            case 'prestamo':
                selectIncognita.value = 'M';
                incognitaActual = 'M';
                capitalInput.value = '2400';
                tasaInput.value = '10';
                tiempoInput.value = '2';
                break;
                
            case 'inversion':
                selectIncognita.value = 'I';
                incognitaActual = 'I';
                capitalInput.value = '4800';
                tasaInput.value = '5';
                tasaUnidadSelect.value = 'trimestral';
                tiempoInput.value = '14';
                tiempoUnidadSelect.value = 'meses';
                break;
                
            case 'ahorro':
                selectIncognita.value = 'C';
                incognitaActual = 'C';
                montoInput.value = '3750';
                tasaInput.value = '10';
                tiempoInput.value = '2.5';
                break;
        }
        
        actualizarInterfaz();
        resultadoDiv.textContent = 'Ejemplo cargado. Completa tu respuesta y evalúa.';
        resultadoDiv.className = 'resultado';
    }

    // Event Listeners
    selectIncognita.addEventListener('change', function() {
        incognitaActual = this.value;
        actualizarInterfaz();
    });

    // Validar campos en tiempo real
    const inputs = [capitalInput, tasaInput, tiempoInput, interesInput, montoInput, respuestaInput];
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            validarCampo(this);
            actualizarInterfaz();
        });
    });

    [tasaUnidadSelect, tiempoUnidadSelect].forEach(select => {
        select.addEventListener('change', actualizarInterfaz);
    });

    // Event Listeners para fórmulas
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            cambiarModoFormula(this.dataset.mode);
        });
    });

    // Botones
    evaluarBtn.addEventListener('click', evaluarRespuesta);
    calcularBtn.addEventListener('click', mostrarSolucion);
    limpiarBtn.addEventListener('click', limpiarCampos);

    // Navegación entre páginas
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const sectionId = this.dataset.section;
            
            // Si la sección no está disponible en esta página, redirigir
            if (sectionId === 'compuesto') {
                window.location.href = 'compuesto.html';
                return;
            }
            
            if (sectionId === 'interes-simple' && document.getElementById('interes-simple').classList.contains('coming-soon')) {
                window.location.href = 'index.html';
                return;
            }
            
            // Ocultar todas las secciones
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            
            // Remover active de todos los items de navegación
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Activar la sección correspondiente
            document.getElementById(sectionId).classList.add('active');
            this.classList.add('active');
        });
    });

    // Ejemplos
    btnEjemplos.forEach(btn => {
        btn.addEventListener('click', function() {
            cargarEjemplo(this.dataset.ejemplo);
        });
    });

    // Inicializar
    limpiarCampos();
});