
const db = new PouchDB('tareas');


const inputName = document.getElementById('nombre');
const inputFecha = document.getElementById('fecha');
const btnAdd = document.getElementById('btnAdd');
const btnList = document.getElementById('btnList');
const btnCompleteAll = document.getElementById('btnCompleteAll');
const taskContainer = document.getElementById('taskContainer');

// Agregar una nueva tarea
btnAdd.addEventListener('click', () => {
    if (!inputName.value.trim()) {
        alert("Por favor ingresa un nombre para la tarea");
        return;
    }

    const tarea = {
        _id: new Date().toISOString(),
        nombre: inputName.value.trim(),
        fecha: inputFecha.value || new Date().toISOString().slice(0, 10),
        completada: false
    };

    db.put(tarea)
        .then(() => {
            inputName.value = '';
            inputFecha.value = '';
            mostrarTareas();
        })
        .catch(err => console.error('Error al guardar tarea:', err));
});

// Listar tareas
btnList.addEventListener('click', mostrarTareas);

// Mostrar todas las tareas en pantalla
function mostrarTareas() {
    db.allDocs({ include_docs: true, descending: true })
        .then(result => {
            taskContainer.innerHTML = '';

            if (result.rows.length === 0) {
                taskContainer.innerHTML = '<p>No hay tareas registradas.</p>';
                return;
            }

            result.rows.forEach(row => {
                const t = row.doc;
                const div = document.createElement('div');
                div.classList.add('task');

                if (t.completada) div.classList.add('completed');

                div.innerHTML = `
                    <h3>${t.nombre}</h3>
                    <p><small>📅 ${t.fecha}</small></p>
                    <p><strong>Estado:</strong> ${t.completada ? '✅ Completada' : '🕓 Pendiente'}</p>
                `;

                if (!t.completada) {
                    const btn = document.createElement('button');
                    btn.textContent = 'Completar';
                    btn.classList.add('complete-btn');
                    btn.onclick = () => completarTarea(t);
                    div.appendChild(btn);
                }

                taskContainer.appendChild(div);
            });
        })
        .catch(err => console.error('Error al listar tareas:', err));
}

// Completar una tarea individual 
function completarTarea(tarea) {
    db.get(tarea._id)
        .then(doc => {
            doc.completada = true;
            return db.put(doc);
        })
        .then(() => mostrarTareas())
        .catch(err => console.error('Error al completar tarea:', err));
}

// Completar todas las tareas pendientes
btnCompleteAll.addEventListener('click', () => {
    db.allDocs({ include_docs: true })
        .then(result => {
            const updates = result.rows
                .filter(r => !r.doc.completada)
                .map(r => {
                    const doc = r.doc;
                    doc.completada = true;
                    return doc;
                });

            return db.bulkDocs(updates);
        })
        .then(() => mostrarTareas())
        .catch(err => console.error('Error al completar todas:', err));
});


mostrarTareas();
