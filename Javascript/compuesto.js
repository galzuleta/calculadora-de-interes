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

    // Fórmulas correctas para cada incógnita
    const formulasCorrectas = {
        'C': 'C = M / (1 + i/m)^(n*m)',
        'i': 'i = m * [(M/C)^(1/(n*m)) - 1]',
        'n': 'n = log(M/C) / (m * log(1 + i/m))',
        'M': 'M = C * (1 + i/m)^(n*m)',
        'I': 'I = M - C'
    };

    // Mapeo de fórmulas para el select
    const formulasSelect = {
        'C': 'C = M / (1 + i/m)^(n*m)',
        'i': 'i = m * [(M/C)^(1/(n*m)) - 1]',
        'n': 'n = log(M/C) / (m * log(1 + i/m))',
        'M': 'M = C * (1 + i/m)^(n*m)',
        'I': 'I = M - C'
    };

    // Función para normalizar fórmulas
    function normalizarFormula(formula) {
        return formula
            .replace(/×/g, '*')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    // Función para verificar si la fórmula es correcta
    function verificarFormulaCorrecta(formulaUsuario, incognita) {
        const formulaUsuarioNormalizada = normalizarFormula(formulaUsuario);
        const formulaCorrectaNormalizada = normalizarFormula(formulasCorrectas[incognita]);
        
        // Verificar si es exactamente igual
        if (formulaUsuarioNormalizada === formulaCorrectaNormalizada) {
            return { esCorrecta: true, formulaCorrecta: formulasCorrectas[incognita] };
        }
        
        // Para el interés, también aceptar la fórmula alternativa
        if (incognita === 'I') {
            const formulaAlternativa = 'I = C * [(1 + i/m)^(n*m) - 1]';
            const formulaAlternativaNormalizada = normalizarFormula(formulaAlternativa);
            
            if (formulaUsuarioNormalizada === formulaAlternativaNormalizada) {
                return { esCorrecta: true, formulaCorrecta: formulaAlternativa };
            }
        }
        
        return { esCorrecta: false, formulaCorrecta: formulasCorrectas[incognita] };
    }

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
            actualizarFormulaSelect();
        } else {
            formulaSelect.style.display = 'none';
            formulaWrite.style.display = 'block';
            if (!writeFormulaInput.value.trim()) {
                writeFormulaInput.value = '';
            }
        }
    }

    // Función para obtener fórmula correcta
    function obtenerFormulaCorrecta() {
        return formulasCorrectas[incognitaActual];
    }

    // Función para actualizar el select de fórmulas
    function actualizarFormulaSelect() {
        const formulaParaIncognita = formulasSelect[incognitaActual];
        
        if (formulaParaIncognita) {
            let encontrada = false;
            for (let i = 0; i < selectFormula.options.length; i++) {
                if (selectFormula.options[i].value === formulaParaIncognita) {
                    selectFormula.selectedIndex = i;
                    encontrada = true;
                    break;
                }
            }
            
            if (!encontrada && selectFormula.options.length > 0) {
                selectFormula.selectedIndex = 0;
            }
        }
    }

    // Función para limpiar campos
    function limpiarCampos() {
        [capitalInput, tasaInput, tiempoInput, montoInput, interesInput, respuestaInput].forEach(input => {
            input.value = '';
            input.style.borderColor = '';
        });
        
        selectIncognita.value = 'C';
        incognitaActual = 'C';
        tiempoUnidadSelect.value = 'anios';
        capitalizacionSelect.value = '1';
        
        actualizarInterfaz();
        resultadoDiv.textContent = 'Completa 3 campos para calcular automáticamente';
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
        
        // Calcular automáticamente si hay suficientes datos (3 campos)
        if (contarCamposLlenos() >= 3) {
            calcularValoresAutomaticos();
        }
        
        // Actualizar fórmula en modo selección
        if (formulaMode === 'select') {
            actualizarFormulaSelect();
        }
    }

    // Calcular valores automáticamente
    function calcularValoresAutomaticos() {
        const C = capitalInput.value ? parseFloat(capitalInput.value) : null;
        const i = tasaInput.value ? parseFloat(tasaInput.value) / 100 : null;
        const n = tiempoInput.value ? convertirTiempoAnios(
            parseFloat(tiempoInput.value),
            tiempoUnidadSelect.value
        ) : null;
        const m = obtenerCapitalizacion();
        const M = montoInput.value ? parseFloat(montoInput.value) : null;
        const I = interesInput.value ? parseFloat(interesInput.value) : null;

        // Solo calcular si los valores son válidos (mayor a 0)
        const C_valido = C && C > 0;
        const i_valido = i && i > 0;
        const n_valido = n && n > 0;
        const m_valido = m && m > 0;
        const M_valido = M && M > 0;
        const I_valido = I && I > 0;

        // Contar campos llenos
        const camposLlenos = [C_valido, i_valido, n_valido, M_valido, I_valido].filter(Boolean).length;

        // Solo calcular si hay al menos 3 campos llenos
        if (camposLlenos >= 3) {
            // Calcular M si hay C, i, n y no es la incógnita seleccionada
            if (C_valido && i_valido && n_valido && m_valido && !M_valido && incognitaActual !== 'M') {
                const montoCalculado = C * Math.pow(1 + i/m, n*m);
                montoInput.value = montoCalculado.toFixed(2);
            }

            // Calcular I si hay M y C y no es la incógnita seleccionada
            if (M_valido && C_valido && !I_valido && incognitaActual !== 'I') {
                const interesCalculado = M - C;
                interesInput.value = interesCalculado.toFixed(2);
            }

            // Calcular I si hay C, i, n y no es la incógnita seleccionada
            if (C_valido && i_valido && n_valido && m_valido && !I_valido && incognitaActual !== 'I') {
                const interesCalculado = C * (Math.pow(1 + i/m, n*m) - 1);
                interesInput.value = interesCalculado.toFixed(2);
            }

            // Calcular M si hay C e I y no es la incógnita seleccionada
            if (C_valido && I_valido && !M_valido && incognitaActual !== 'M') {
                const montoCalculado = C + I;
                montoInput.value = montoCalculado.toFixed(2);
            }

            // Calcular C si hay M e I y no es la incógnita seleccionada
            if (M_valido && I_valido && !C_valido && incognitaActual !== 'C') {
                const capitalCalculado = M - I;
                capitalInput.value = capitalCalculado.toFixed(2);
            }

            // Calcular C si hay M, i, n y no es la incógnita seleccionada
            if (M_valido && i_valido && n_valido && m_valido && !C_valido && incognitaActual !== 'C') {
                const capitalCalculado = M / Math.pow(1 + i/m, n*m);
                capitalInput.value = capitalCalculado.toFixed(2);
            }
        }
    }

    // Validar campos para evaluación (4 campos requeridos)
    function validarCamposParaEvaluacion() {
        const camposLlenos = contarCamposLlenos();
        
        if (camposLlenos < 4) {
            return {
                valido: false,
                mensaje: `Para evaluar necesitas completar 4 campos con valores mayores a cero. Tienes ${camposLlenos} de 4.`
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

    // Validar fórmula escrita - SIEMPRE permitir evaluación
    function validarFormulaEscrita() {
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
        // Validar campos numéricos (4 campos requeridos para evaluación)
        const validacionCampos = validarCamposParaEvaluacion();
        if (!validacionCampos.valido) {
            resultadoDiv.textContent = validacionCampos.mensaje;
            resultadoDiv.className = 'resultado incorrecto';
            return;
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

        // Obtener la fórmula que usó el usuario
        let formulaUsuario = '';
        if (formulaMode === 'select') {
            formulaUsuario = selectFormula.value;
        } else {
            formulaUsuario = writeFormulaInput.value.trim();
        }

        // VERIFICAR FÓRMULA
        const validacionFormula = verificarFormulaCorrecta(formulaUsuario, incognitaActual);
        const formulaEsCorrecta = validacionFormula.esCorrecta;
        const formulaCorrectaMostrar = validacionFormula.formulaCorrecta;

        if (esCorrecto) {
            if (formulaEsCorrecta) {
                resultadoDiv.innerHTML = `
                    <strong>¡Correcto! 🎉 Tu respuesta y fórmula son acertadas.</strong>
                    <div class="formula-display">${formulaCorrectaMostrar} = ${valorReal.toFixed(2)}</div>
                `;
            } else {
                resultadoDiv.innerHTML = `
                    <strong>¡Correcto! 🎉 Tu respuesta es acertada.</strong>
                    <div class="formula-display">
                        ${formulaCorrectaMostrar} = ${valorReal.toFixed(2)}<br><br>
                        <strong>Nota:</strong> Tu fórmula "${formulaUsuario}" no es la correcta para calcular ${nombresVariables[incognitaActual]}<br>
                        <strong>La fórmula correcta es:</strong> ${formulaCorrectaMostrar}
                    </div>
                `;
            }
            resultadoDiv.className = 'resultado correcto';
        } else {
            resultadoDiv.innerHTML = `
                <strong>Incorrecto</strong>
                <div class="formula-display">
                    El resultado correcto (${nombresVariables[incognitaActual]}): ${valorReal.toFixed(2)}<br>
                    Tu respuesta: ${respuestaUsuario.toFixed(2)}<br><br>
                    ${!formulaEsCorrecta ? 
                        `<strong>Tu fórmula "${formulaUsuario}" no es correcta.</strong><br>
                         <strong>La fórmula correcta es:</strong><br>
                         ${formulaCorrectaMostrar}` : 
                        `<strong>La fórmula es correcta pero el resultado no.</strong><br>
                         ${formulaCorrectaMostrar} = ${valorReal.toFixed(2)}`
                    }
                </div>
            `;
            resultadoDiv.className = 'resultado incorrecto';
        }
    }

    // Función para mostrar solución
    function mostrarSolucion() {
        const validacion = validarCamposParaEvaluacion();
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