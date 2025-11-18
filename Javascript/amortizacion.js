document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const montoCredito = document.getElementById('montoCredito');
    const tasaCredito = document.getElementById('tasaCredito');
    const tiempoCredito = document.getElementById('tiempoCredito');
    const tiempoUnidadCredito = document.getElementById('tiempoUnidadCredito');
    const pagosAnio = document.getElementById('pagosAnio');
    const tipoTabla = document.getElementById('tipoTabla');
    const calcularCredito = document.getElementById('calcularCredito');
    const limpiarCredito = document.getElementById('limpiarCredito');
    const resumenCredito = document.getElementById('resumenCredito');
    const tablaAmortizacion = document.getElementById('tablaAmortizacion');
    const tablaBody = document.getElementById('tablaBody');
    const cuotaPromedio = document.getElementById('cuotaPromedio');
    const interesTotal = document.getElementById('interesTotal');
    const totalPagar = document.getElementById('totalPagar');
    const numeroCuotas = document.getElementById('numeroCuotas');
    const exportarPDF = document.getElementById('exportarPDF');
    const exportarExcel = document.getElementById('exportarExcel');
    const navItems = document.querySelectorAll('.nav-item');

    // Variables globales para almacenar datos
    let datosCredito = null;
    let resultadoCalculo = null;

    // Función para limpiar campos
    function limpiarCampos() {
        montoCredito.value = '';
        tasaCredito.value = '';
        tiempoCredito.value = '';
        tiempoUnidadCredito.value = 'anios';
        pagosAnio.value = '12';
        tipoTabla.value = 'francesa';
        
        resumenCredito.classList.add('hidden');
        tablaAmortizacion.classList.add('hidden');
        tablaBody.innerHTML = '';
        
        datosCredito = null;
        resultadoCalculo = null;
    }

    // Validar campo numérico
    function validarCampo(input) {
        if (input.value && input.value !== '') {
            const valor = parseFloat(input.value);
            if (isNaN(valor) || valor <= 0) {
                input.style.borderColor = '#f44336';
                return false;
            }
            input.style.borderColor = '#4caf50';
            return true;
        }
        input.style.borderColor = '';
        return true;
    }

    // Validar todos los campos
    function validarCampos() {
        const campos = [montoCredito, tasaCredito, tiempoCredito];
        let valido = true;
        
        campos.forEach(campo => {
            if (!validarCampo(campo)) {
                valido = false;
            }
        });
        
        return valido;
    }

    // Convertir tiempo a años
    function convertirTiempoAnios(tiempo, unidad) {
        return unidad === 'meses' ? tiempo / 12 : tiempo;
    }

    // Calcular tabla francesa
    function calcularTablaFrancesa(C, i, n, m) {
        const i_mensual = i / 100 / m;
        const n_total = n * m;
        
        // Fórmula cuota constante
        const cuota = C * (i_mensual * Math.pow(1 + i_mensual, n_total)) / (Math.pow(1 + i_mensual, n_total) - 1);
        
        const amortizaciones = [];
        let saldo = C;
        let totalIntereses = 0;
        
        for (let periodo = 1; periodo <= n_total; periodo++) {
            const interes = saldo * i_mensual;
            const amortizacion = cuota - interes;
            const saldoFinal = saldo - amortizacion;
            
            amortizaciones.push({
                periodo,
                saldoInicial: saldo,
                cuota: cuota,
                interes: interes,
                amortizacion: amortizacion,
                saldoFinal: saldoFinal
            });
            
            totalIntereses += interes;
            saldo = saldoFinal;
        }
        
        return {
            amortizaciones,
            cuotaPromedio: cuota,
            totalIntereses,
            totalPagar: C + totalIntereses,
            numeroCuotas: n_total
        };
    }

    // Calcular tabla alemana
    function calcularTablaAlemana(C, i, n, m) {
        const i_mensual = i / 100 / m;
        const n_total = n * m;
        const amortizacionConstante = C / n_total;
        
        const amortizaciones = [];
        let saldo = C;
        let totalIntereses = 0;
        let cuotas = [];
        
        for (let periodo = 1; periodo <= n_total; periodo++) {
            const interes = saldo * i_mensual;
            const cuota = amortizacionConstante + interes;
            const saldoFinal = saldo - amortizacionConstante;
            
            amortizaciones.push({
                periodo,
                saldoInicial: saldo,
                cuota: cuota,
                interes: interes,
                amortizacion: amortizacionConstante,
                saldoFinal: saldoFinal
            });
            
            cuotas.push(cuota);
            totalIntereses += interes;
            saldo = saldoFinal;
        }
        
        const cuotaPromedio = cuotas.reduce((a, b) => a + b, 0) / cuotas.length;
        
        return {
            amortizaciones,
            cuotaPromedio,
            totalIntereses,
            totalPagar: C + totalIntereses,
            numeroCuotas: n_total
        };
    }

    // Formatear moneda
    function formatearMoneda(valor) {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'USD'
        }).format(valor);
    }

    // Mostrar resultados
    function mostrarResultados(resultado, datos) {
        // Guardar datos para exportación
        datosCredito = datos;
        resultadoCalculo = resultado;
        
        // Actualizar resumen
        cuotaPromedio.textContent = formatearMoneda(resultado.cuotaPromedio);
        interesTotal.textContent = formatearMoneda(resultado.totalIntereses);
        totalPagar.textContent = formatearMoneda(resultado.totalPagar);
        numeroCuotas.textContent = resultado.numeroCuotas;
        
        resumenCredito.classList.remove('hidden');
        
        // Generar tabla
        tablaBody.innerHTML = '';
        resultado.amortizaciones.forEach(item => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${item.periodo}</td>
                <td>${formatearMoneda(item.saldoInicial)}</td>
                <td>${formatearMoneda(item.cuota)}</td>
                <td>${formatearMoneda(item.interes)}</td>
                <td>${formatearMoneda(item.amortizacion)}</td>
                <td>${formatearMoneda(item.saldoFinal)}</td>
            `;
            tablaBody.appendChild(fila);
        });
        
        tablaAmortizacion.classList.remove('hidden');
    }

    // Calcular crédito
    function calcularCreditoHandler() {
        if (!validarCampos()) {
            alert('Por favor, completa todos los campos con valores válidos mayores a cero.');
            return;
        }
        
        const C = parseFloat(montoCredito.value);
        const i = parseFloat(tasaCredito.value);
        const n = convertirTiempoAnios(
            parseFloat(tiempoCredito.value),
            tiempoUnidadCredito.value
        );
        const m = parseInt(pagosAnio.value);
        const tipo = tipoTabla.value;
        
        const datos = {
            monto: C,
            tasa: i,
            tiempo: n,
            pagosAnio: m,
            tipoTabla: tipo,
            tiempoUnidad: tiempoUnidadCredito.value,
            tiempoOriginal: parseFloat(tiempoCredito.value)
        };
        
        let resultado;
        
        if (tipo === 'francesa') {
            resultado = calcularTablaFrancesa(C, i, n, m);
        } else {
            resultado = calcularTablaAlemana(C, i, n, m);
        }
        
        mostrarResultados(resultado, datos);
    }

    // Exportar a PDF
    function exportarPDFHandler() {
        if (!resultadoCalculo || !datosCredito) {
            alert('Primero debes calcular un crédito para exportar.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Configuración del documento
        doc.setFont('helvetica');
        doc.setFontSize(16);
        
        // Título
        doc.text('SIMULADOR DE CRÉDITO BANCARIO', 105, 15, { align: 'center' });
        
        // Información del crédito
        doc.setFontSize(12);
        doc.text(`Monto del Crédito: ${formatearMoneda(datosCredito.monto)}`, 20, 30);
        doc.text(`Tasa de Interés Anual: ${datosCredito.tasa}%`, 20, 38);
        doc.text(`Tiempo: ${datosCredito.tiempoOriginal} ${datosCredito.tiempoUnidad}`, 20, 46);
        doc.text(`Pagos por Año: ${datosCredito.pagosAnio}`, 20, 54);
        doc.text(`Sistema: ${datosCredito.tipoTabla === 'francesa' ? 'Tabla Francesa' : 'Tabla Alemana'}`, 20, 62);
        
        // Resumen
        doc.text(`Cuota Promedio: ${formatearMoneda(resultadoCalculo.cuotaPromedio)}`, 120, 30);
        doc.text(`Interés Total: ${formatearMoneda(resultadoCalculo.totalIntereses)}`, 120, 38);
        doc.text(`Total a Pagar: ${formatearMoneda(resultadoCalculo.totalPagar)}`, 120, 46);
        doc.text(`Número de Cuotas: ${resultadoCalculo.numeroCuotas}`, 120, 54);
        
        // Preparar datos para la tabla
        const tableData = resultadoCalculo.amortizaciones.map(item => [
            item.periodo,
            formatearMoneda(item.saldoInicial),
            formatearMoneda(item.cuota),
            formatearMoneda(item.interes),
            formatearMoneda(item.amortizacion),
            formatearMoneda(item.saldoFinal)
        ]);

        // Crear tabla
        doc.autoTable({
            startY: 70,
            head: [['Cuota', 'Saldo Inicial', 'Cuota', 'Interés', 'Amortización', 'Saldo Final']],
            body: tableData,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [156, 39, 176] }
        });

        // Guardar PDF
        const fecha = new Date().toISOString().split('T')[0];
        doc.save(`simulacion_credito_${fecha}.pdf`);
    }

    // Exportar a Excel
    function exportarExcelHandler() {
        if (!resultadoCalculo || !datosCredito) {
            alert('Primero debes calcular un crédito para exportar.');
            return;
        }

        // Crear libro de trabajo
        const wb = XLSX.utils.book_new();
        
        // Hoja de resumen
        const resumenData = [
            ['SIMULADOR DE CRÉDITO BANCARIO'],
            [''],
            ['INFORMACIÓN DEL CRÉDITO', ''],
            ['Monto del Crédito', formatearMoneda(datosCredito.monto)],
            ['Tasa de Interés Anual', `${datosCredito.tasa}%`],
            ['Tiempo', `${datosCredito.tiempoOriginal} ${datosCredito.tiempoUnidad}`],
            ['Pagos por Año', datosCredito.pagosAnio],
            ['Sistema', datosCredito.tipoTabla === 'francesa' ? 'Tabla Francesa' : 'Tabla Alemana'],
            [''],
            ['RESUMEN DEL CRÉDITO', ''],
            ['Cuota Promedio', formatearMoneda(resultadoCalculo.cuotaPromedio)],
            ['Interés Total', formatearMoneda(resultadoCalculo.totalIntereses)],
            ['Total a Pagar', formatearMoneda(resultadoCalculo.totalPagar)],
            ['Número de Cuotas', resultadoCalculo.numeroCuotas],
            [''],
            ['TABLA DE AMORTIZACIÓN'],
            ['Cuota', 'Saldo Inicial', 'Cuota', 'Interés', 'Amortización', 'Saldo Final']
        ];

        // Agregar datos de amortización
        resultadoCalculo.amortizaciones.forEach(item => {
            resumenData.push([
                item.periodo,
                item.saldoInicial,
                item.cuota,
                item.interes,
                item.amortizacion,
                item.saldoFinal
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(resumenData);
        
        // Estilos básicos
        ws['!cols'] = [
            { width: 10 }, // Cuota
            { width: 15 }, // Saldo Inicial
            { width: 15 }, // Cuota
            { width: 15 }, // Interés
            { width: 15 }, // Amortización
            { width: 15 }  // Saldo Final
        ];

        XLSX.utils.book_append_sheet(wb, ws, 'Simulación de Crédito');

        // Guardar archivo
        const fecha = new Date().toISOString().split('T')[0];
        XLSX.writeFile(wb, `simulacion_credito_${fecha}.xlsx`);
    }

    // Navegación entre páginas
    function configurarNavegacion() {
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                const sectionId = this.dataset.section;
                
                // Redirección entre páginas
                if (sectionId === 'interes-simple') {
                    window.location.href = 'index.html';
                    return;
                }
                
                if (sectionId === 'compuesto') {
                    window.location.href = 'compuesto.html';
                    return;
                }
                
                // Para la sección actual (amortización), activarla normalmente
                document.querySelectorAll('.section').forEach(section => {
                    section.classList.remove('active');
                });
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                document.getElementById(sectionId).classList.add('active');
                this.classList.add('active');
            });
        });
    }

    // Event Listeners
    calcularCredito.addEventListener('click', calcularCreditoHandler);
    limpiarCredito.addEventListener('click', limpiarCampos);
    exportarPDF.addEventListener('click', exportarPDFHandler);
    exportarExcel.addEventListener('click', exportarExcelHandler);

    // Validación en tiempo real
    [montoCredito, tasaCredito, tiempoCredito].forEach(input => {
        input.addEventListener('input', function() {
            validarCampo(this);
        });
    });

    // Configurar navegación
    configurarNavegacion();

    // Inicializar
    limpiarCampos();
});