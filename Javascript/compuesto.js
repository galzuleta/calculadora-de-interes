document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const capitalInput = document.getElementById('capitalCompuesto');
    const tasaInput = document.getElementById('tasaCompuesto');
    const tiempoInput = document.getElementById('tiempoCompuesto');
    const tiempoUnidadSelect = document.getElementById('tiempoUnidadCompuesto');
    const capitalizacionSelect = document.getElementById('capitalizacion');
    const montoInput = document.getElementById('montoCompuesto');
    const interesInput = document.getElementById('interesCompuesto');
    const respuestaInput = document.getElementById('respuestaUsuarioCompuesto');
    const unidadRespuesta = document.getElementById('unidadRespuestaCompuesto');
    const incognitaNombre = document.getElementById('incognitaNombreCompuesto');
    const selectIncognita = document.getElementById('selectIncognitaCompuesto');
    const selectFormula = document.getElementById('selectFormulaCompuesto');
    const evaluarBtn = document.getElementById('evaluarBtnCompuesto');
    const calcularBtn = document.getElementById('calcularBtnCompuesto');
    const limpiarBtn = document.getElementById('limpiarBtnCompuesto');
    const resultadoDiv = document.getElementById('resultadoCompuesto');
    const btnEjemplos = document.querySelectorAll('.btn[data-ejemplo]');
    const navItems = document.querySelectorAll('.nav-item');

    // Elementos para fórmulas
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const formulaSelect = document.getElementById('formulaSelectCompuesto');
    const formulaWrite = document.getElementById('formulaWriteCompuesto');
    const writeFormulaInput = document.getElementById('writeFormulaCompuesto');

    let incognitaActual = 'C';
    let formulaMode = 'select';

    // Nombres y unidades
    const nombresVariables = {
        'C': 'Capital Inicial (C)', 
        'i': 'Tasa de interés (i)', 
        'n': 'Tiempo (n)',
        'M': 'Monto Final (M)', 
        'I': 'Interés Compuesto (I)'
    };

    const unidadesRespuesta = {
        'C': '$', 'i': '%', 'n': 'años', 'M': '$', 'I': '$'
    };

    // Fórmulas correctas
    const formulasCorrectas = {
        'C': 'C = M / (1 + i/m)^(n×m)',
        'i': 'i = m × [(M/C)^(1/(n×m)) - 1]',
        'n': 'n = log(M/C) / (m × log(1 + i/m))',
        'M': 'M = C × (1 + i/m)^(n×m)',
        'I': 'I = M - C = C × [(1 + i/m)^(n×m) - 1]'
    };

    // Función para cambiar modo de fórmula
    function cambiarModoFormula(modo) {
        formulaMode = modo;
        
        toggleBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.mode === modo) {
                btn.classList.add('active');
            }
        });
        
        if (modo === 'select') {
            formulaSelect.style.display = 'block';
            formulaWrite.style.display = 'none';
            actualizarFormulaSugerida();
        } else {
            formulaSelect.style.display = 'none';
            formulaWrite.style.display = 'block';
            if (!writeFormulaInput.value.trim()) {
                writeFormulaInput.value = 'M = C * (1 + i/m)^(n*m)';
            }
        }
    }

    // Función para obtener fórmula correcta
    function obtenerFormulaCorrecta() {
        return formulasCorrectas[incognitaActual];
    }

    // Función para limpiar campos
    function limpiarCampos() {
        [capitalInput, tasaInput, tiempoInput, montoInput, interesInput, respuestaInput].forEach(input => {
            input.value = '';
            input.style.borderColor = '';
        });
        
        selectIncognita.value = 'C';
        selectFormula.value = 'M = C * (1 + i/m)^(n*m)';
        incognitaActual = 'C';
        tiempoUnidadSelect.value = 'anios';
        capitalizacionSelect.value = '1';
        
        actualizarInterfaz();
        resultadoDiv.textContent = 'Completa 4 campos para calcular la incógnita seleccionada';
        resultadoDiv.className = 'resultado';
        
        cambiarModoFormula('select');
    }

    // Contar campos llenos con valores válidos (mayor a 0)
    function contarCamposLlenos() {
        const campos = [capitalInput, tasaInput, tiempoInput, montoInput, interesInput];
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

    // Convertir tiempo a años
    function convertirTiempoAnios(tiempo, unidad) {
        return unidad === 'meses' ? tiempo / 12 : tiempo;
    }

    // Obtener valor de capitalización
    function obtenerCapitalizacion() {
        return parseInt(capitalizacionSelect.value);
    }

    // Actualizar interfaz
    function actualizarInterfaz() {
        incognitaNombre.textContent = nombresVariables[incognitaActual];
        unidadRespuesta.textContent = unidadesRespuesta[incognitaActual];
        
        // Validar todos los campos
        [capitalInput, tasaInput, tiempoInput, montoInput, interesInput].forEach(validarCampo);
        
        // Actualizar fórmula sugerida solo en modo selección
        if (formulaMode === 'select') {
            actualizarFormulaSugerida();
        }
    }

    // Actualizar fórmula sugerida
    function actualizarFormulaSugerida() {
        selectFormula.value = obtenerFormulaCorrecta();
    }

    // Validar campos (4 campos llenos con valores > 0)
    function validarCampos() {
        const camposLlenos = contarCamposLlenos();
        
        if (camposLlenos < 4) {
            return {
                valido: false,
                mensaje: `Debes completar exactamente 4 campos con valores mayores a cero para calcular ${nombresVariables[incognitaActual]}.`
            };
        }

        // Verificar que todos los campos llenos sean válidos
        const campos = [capitalInput, tasaInput, tiempoInput, montoInput, interesInput];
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
        const i = tasaInput.value ? parseFloat(tasaInput.value) / 100 : 0;
        const n = tiempoInput.value ? convertirTiempoAnios(
            parseFloat(tiempoInput.value),
            tiempoUnidadSelect.value
        ) : 0;
        const m = obtenerCapitalizacion();
        const M = montoInput.value ? parseFloat(montoInput.value) : 0;
        const I = interesInput.value ? parseFloat(interesInput.value) : 0;

        let resultado = 0;
        let formulaUsada = obtenerFormulaCorrecta();

        switch (incognitaActual) {
            case 'C':
                if (M > 0 && i > 0 && n > 0 && m > 0) {
                    resultado = M / Math.pow(1 + i/m, n*m);
                }
                break;
            case 'i':
                // Resolver para i usando aproximación numérica
                if (C > 0 && M > 0 && n > 0 && m > 0) {
                    resultado = m * (Math.pow(M/C, 1/(n*m)) - 1) * 100;
                }
                break;
            case 'n':
                if (C > 0 && M > 0 && i > 0 && m > 0) {
                    resultado = Math.log(M/C) / (m * Math.log(1 + i/m));
                }
                break;
            case 'M':
                if (C > 0 && i > 0 && n > 0 && m > 0) {
                    resultado = C * Math.pow(1 + i/m, n*m);
                }
                break;
            case 'I':
                if (M > 0 && C > 0) {
                    resultado = M - C;
                } else if (C > 0 && i > 0 && n > 0 && m > 0) {
                    resultado = C * (Math.pow(1 + i/m, n*m) - 1);
                }
                break;
        }

        return { resultado, formulaUsada };
    }

    // Función para evaluar respuesta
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

        // Validar que la respuesta sea positiva (excepto para tasa que puede ser 0)
        if (respuestaUsuario < 0 || (incognitaActual !== 'i' && respuestaUsuario === 0)) {
            resultadoDiv.textContent = 'Tu respuesta debe ser un número mayor a cero';
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }

        // Calcular valor real
        const { resultado: valorReal, formulaUsada } = calcularValorReal();
        
        // Validar que el cálculo fue exitoso
        if (isNaN(valorReal) || !isFinite(valorReal)) {
            resultadoDiv.textContent = 'Error en el cálculo. Verifica que los datos sean consistentes.';
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }
        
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
        
        // Validar que el cálculo fue exitoso
        if (isNaN(valorReal) || !isFinite(valorReal)) {
            resultadoDiv.textContent = 'Error en el cálculo. Verifica que los datos sean consistentes.';
            resultadoDiv.className = 'resultado incorrecto';
            return;
        }
        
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
            case 'ejercicio02':
                selectIncognita.value = 'M';
                incognitaActual = 'M';
                capitalInput.value = '4000';
                tasaInput.value = '5.5';
                tiempoInput.value = '3';
                capitalizacionSelect.value = '4'; // Trimestral
                break;
                
            case 'ejercicioMaria':
                selectIncognita.value = 'M';
                incognitaActual = 'M';
                capitalInput.value = '4200';
                tasaInput.value = '5';
                tiempoInput.value = '2';
                capitalizacionSelect.value = '4'; // Trimestral
                break;
                
            case 'ejercicioAna':
                selectIncognita.value = 'M';
                incognitaActual = 'M';
                capitalInput.value = '2500';
                tasaInput.value = '6';
                tiempoInput.value = '2';
                capitalizacionSelect.value = '2'; // Semestral
                break;
                
            case 'inversion':
                selectIncognita.value = 'M';
                incognitaActual = 'M';
                capitalInput.value = '5000';
                tasaInput.value = '8';
                tiempoInput.value = '3';
                capitalizacionSelect.value = '4';
                break;
                
            case 'ahorro':
                selectIncognita.value = 'C';
                incognitaActual = 'C';
                montoInput.value = '10000';
                tasaInput.value = '6';
                tiempoInput.value = '5';
                capitalizacionSelect.value = '12';
                break;
                
            case 'crecimiento':
                selectIncognita.value = 'i';
                incognitaActual = 'i';
                capitalInput.value = '2000';
                montoInput.value = '3000';
                tiempoInput.value = '4';
                capitalizacionSelect.value = '2';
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
    const inputs = [capitalInput, tasaInput, tiempoInput, montoInput, interesInput, respuestaInput];
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            if (this !== respuestaInput) {
                validarCampo(this);
            }
            actualizarInterfaz();
        });
    });

    [tiempoUnidadSelect, capitalizacionSelect].forEach(select => {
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

    // Navegación
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const sectionId = this.dataset.section;
            
            // Redirección entre páginas
            if (sectionId === 'interes-simple') {
                window.location.href = 'index.html';
                return;
            }
            
            if (sectionId === 'amortizacion') {
                // Para amortización, mostrar mensaje
                document.querySelectorAll('.section').forEach(section => {
                    section.classList.remove('active');
                });
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                document.getElementById(sectionId).classList.add('active');
                this.classList.add('active');
                return;
            }
            
            // Para la sección actual (compuesto), activarla normalmente
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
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

    // Campo personalizado para capitalización
    capitalizacionSelect.addEventListener('change', function() {
        if (this.value === '0') {
            const valorPersonalizado = prompt('Ingresa el número de capitalizaciones por año:');
            if (valorPersonalizado && !isNaN(valorPersonalizado) && parseInt(valorPersonalizado) > 0) {
                // Crear nueva opción personalizada
                const nuevaOpcion = document.createElement('option');
                nuevaOpcion.value = valorPersonalizado;
                nuevaOpcion.textContent = `Personalizada (${valorPersonalizado})`;
                capitalizacionSelect.appendChild(nuevaOpcion);
                capitalizacionSelect.value = valorPersonalizado;
            } else {
                capitalizacionSelect.value = '1';
            }
        }
        actualizarInterfaz();
    });

    // Inicializar
    limpiarCampos();
});