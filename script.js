// ====================================================
// ¡¡IMPORTANTE!! Pega tu URL de Render aquí
// ====================================================
const API_URL = 'https://api-cartas-zzl9.onrender.com/cartas'; // <-- ¡VERIFICA TU URL!


// Referencias a los elementos del HTML
const listaCartas = document.getElementById('lista-cartas');
const formCarta = document.getElementById('form-carta');
const btnCancelar = document.getElementById('btn-cancelar');

// Campos del formulario
const editId = document.getElementById('edit-id');
const nombre = document.getElementById('nombre');
const rareza = document.getElementById('rareza');
const precio = document.getElementById('precio');


// --- READ (Leer todas las cartas) ---
async function cargarCartas() {
    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) throw new Error('Error en la respuesta de la API');
        const cartas = await respuesta.json();
        
        listaCartas.innerHTML = ''; // Limpiamos el "Cargando..."

        if (cartas.length === 0) {
            listaCartas.innerHTML = '<p>No hay cartas en la base de datos.</p>';
            return;
        }

        // "Pintamos" cada carta en el HTML
        cartas.forEach(carta => {
            const divCarta = document.createElement('div');
            // ¡AÑADIMOS EL BOTÓN DE EDITAR!
            divCarta.innerHTML = `
                <p>
                    <strong>Nombre:</strong> ${carta.nombre} | 
                    <strong>Precio:</strong> $${carta.precio} | 
                    <strong>Rareza:</strong> ${carta.rareza || 'N/A'} |
                    <strong>ID:</strong> ${carta._id}
                </p>
                <button onclick="prepararEdicion('${carta._id}', '${carta.nombre}', '${carta.rareza || ''}', '${carta.precio}')">Editar</button>
                <button onclick="borrarCarta('${carta._id}')">Borrar</button>
                <hr>
            `;
            listaCartas.appendChild(divCarta);
        });

    } catch (error) {
        console.error('Error al cargar las cartas:', error);
        listaCartas.innerHTML = '<p>Error al cargar datos.</p>';
    }
}

// --- PREPARAR EDICIÓN (Llena el formulario con datos) ---
function prepararEdicion(id, nombreCarta, rarezaCarta, precioCarta) {
    // Llenamos el formulario con los datos de la carta
    editId.value = id; // Guardamos el ID en el campo oculto
    nombre.value = nombreCarta;
    rareza.value = rarezaCarta;
    precio.value = precioCarta;

    // Mostramos el botón de "Cancelar"
    btnCancelar.style.display = 'inline'; 
}

// --- CANCELAR EDICIÓN (Limpia el formulario) ---
btnCancelar.addEventListener('click', () => {
    editId.value = ''; // Limpiamos el ID oculto
    formCarta.reset(); // Limpiamos los campos
    btnCancelar.style.display = 'none'; // Ocultamos el botón "Cancelar"
});


// --- CREATE y UPDATE (Manejar el formulario) ---
formCarta.addEventListener('submit', async (evento) => {
    evento.preventDefault(); // Evita que la página se recargue

    // Revisamos si el campo oculto "edit-id" tiene un ID
    const id = editId.value;

    // Creamos el objeto con los datos del formulario
    const datosCarta = {
        nombre: nombre.value,
        rareza: rareza.value,
        precio: precio.value,
    };

    if (id) {
        // --- Si hay ID, actualizamos (PUT) ---
        await actualizarCarta(id, datosCarta);
    } else {
        // --- Si no hay ID, creamos (POST) ---
        await crearCarta(datosCarta);
    }

    // Limpiamos el formulario y recargamos la lista
    formCarta.reset();
    editId.value = '';
    btnCancelar.style.display = 'none';
    cargarCartas(); 
});


// --- Función para CREAR (POST) ---
async function crearCarta(datos) {
    try {
        const respuesta = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const cartaCreada = await respuesta.json();
        console.log('Carta creada:', cartaCreada);
    } catch (error) {
        console.error('Error al crear la carta:', error);
    }
}

// --- Función para ACTUALIZAR (PUT) ---
async function actualizarCarta(id, datos) {
    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        const cartaActualizada = await respuesta.json();
        console.log('Carta actualizada:', cartaActualizada);
    } catch (error) {
        console.error('Error al actualizar la carta:', error);
    }
}


// --- DELETE (Borrar una carta) ---
async function borrarCarta(id) {
    if (!confirm('¿Seguro que quieres borrar esta carta?')) {
        return;
    }
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        console.log('Carta borrada');
        cargarCartas(); // Recargamos la lista
    } catch (error) {
        console.error('Error al borrar:', error);
    }
}


// --- ¡Arrancamos! ---
cargarCartas();