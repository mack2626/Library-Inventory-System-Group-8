let inventory = {
    categories: [
        { id: 1, name: "Fiction" },
        { id: 2, name: "Non-fiction" },
        { id: 3, name: "Children" },
        { id: 4, name: "Reference" }
    ],
    locations: [
        { id: 1, name: "Shelf A – Ground floor" },
        { id: 2, name: "Shelf B – Reading nook" },
        { id: 3, name: "Back room" }
    ],
    staff: [
        { id: 1, name: "Admin User", locationId: 1, username: "admin", password: "admin123" },
        { id: 2, name: "Maria Santos", locationId: 2, username: "maria", password: "maria123" }
    ],
    suppliers: [
        { id: 1, name: "Bright Page Distributors" },
        { id: 2, name: "Metro Book Supply" }
    ],
    books: [
        { id: 1, title: "The Little Prince", author: "Antoine de Saint-Exupéry", categoryId: 1, locationId: 1, staffId: 1, status: "Available", qty: 5 },
        { id: 2, title: "Noli Me Tangere", author: "José Rizal", categoryId: 1, locationId: 1, staffId: 2, status: "Borrowed", qty: 2 },
        { id: 3, title: "Atomic Habits", author: "James Clear", categoryId: 2, locationId: 2, staffId: 2, status: "Reserved", qty: 1 },
        { id: 4, title: "Oxford Dictionary", author: "Oxford Press", categoryId: 4, locationId: 3, staffId: 1, status: "Available", qty: 3 },
        { id: 5, title: "Where the Wild Things Are", author: "Maurice Sendak", categoryId: 3, locationId: 2, staffId: 1, status: "Lost", qty: 0 }
    ],
    batches: [
        { id: 1, supplierId: 1, date: "2026-10-12", qty: 20, cost: 8500 },
        { id: 2, supplierId: 2, date: "2026-11-03", qty: 12, cost: 5200 },
        { id: 3, supplierId: 1, date: "2026-11-20", qty: 8, cost: 3100 }
    ]
};

let nextId = 100;
let editIndex = -1;

document.getElementById('loginForm').onsubmit = function(event) {
    event.preventDefault();
    let username = document.getElementById('username').value;
    let password = document.getElementById('password').value;
    for (let i = 0; i < inventory.staff.length; i++) {
        let person = inventory.staff[i];
        if (username === person.username && password === person.password) {
            document.getElementById('login').hidden = true;
            document.getElementById('staffApp').hidden = false;
            document.getElementById('welcome').textContent = 'Hello, ' + person.name;
            document.getElementById('loginError').textContent = '';
            document.getElementById('loginForm').reset();
            showPage('dashboard');
            return;
        }
    }
    document.getElementById('loginError').textContent = 'Incorrect username or password.';
};

function logout() {
    document.getElementById('staffApp').hidden = true;
    document.getElementById('login').hidden = false;
}

function showPage(page) {
    let sections = document.querySelectorAll('.staff-section');
    for (let i = 0; i < sections.length; i++) {
        sections[i].hidden = sections[i].id != page;
    }
    let buttons = document.querySelectorAll('.staff-sidebar button');
    for (let i = 0; i < buttons.length; i++) {
        if (buttons[i].textContent.toLowerCase() == page) {
            buttons[i].classList.add('active');
        } else {
            buttons[i].classList.remove('active');
        }
    }
    if (page === 'dashboard') {
        showDashboard();
    } else {
        updateChoices();
        showRecords(page);
    }
}

function getName(list, id) {
    for (let i = 0; i < inventory[list].length; i++) {
        if (inventory[list][i].id === id) {
            return inventory[list][i].name;
        }
    }
    return 'Not assigned';
}

function fillSelect(id, list, firstOption) {
    let select = document.getElementById(id);
    let oldValue = select.value;
    select.innerHTML = '';
    if (firstOption != '') {
        select.add(new Option(firstOption, ''));
    }
    for (let i = 0; i < list.length; i++) {
        select.add(new Option(list[i].name, list[i].id));
    }
    if (oldValue != '') {
        select.value = oldValue;
        if (select.selectedIndex == -1) {
            select.selectedIndex = 0;
        }
    }
}

function updateChoices() {
    fillSelect('booksCategory', inventory.categories, 'All categories');
    fillSelect('batchesSupplier', inventory.suppliers, 'All suppliers');
    fillSelect('books_categoryId', inventory.categories, '');
    fillSelect('books_locationId', inventory.locations, '');
    fillSelect('books_staffId', inventory.staff, '');
    fillSelect('staff_locationId', inventory.locations, '');
    fillSelect('batches_supplierId', inventory.suppliers, '');
}

function matchesFilter(page, record) {
    if (page === 'books') {
        let search = document.getElementById('booksSearch').value.toLowerCase();
        let status = document.getElementById('booksStatus').value;
        let category = document.getElementById('booksCategory').value;
        let title = record.title.toLowerCase();
        let author = record.author.toLowerCase();
        if (!title.includes(search) && !author.includes(search)) return false;
        if (status !== '' && record.status !== status) return false;
        if (category !== '' && record.categoryId !== Number(category)) return false;
    }
    if (page === 'staff') {
        let search = document.getElementById('staffSearch').value.toLowerCase();
        if (!record.name.toLowerCase().includes(search) && !record.username.toLowerCase().includes(search)) return false;
    }
    if (page === 'batches') {
        let supplier = document.getElementById('batchesSupplier').value;
        if (supplier !== '' && record.supplierId !== Number(supplier)) return false;
    }
    return true;
}

function addCell(row, value) {
    let cell = row.insertCell();
    cell.textContent = value;
    return cell;
}

function showRecords(page) {
    let records = inventory[page];
    let table = document.getElementById(page + 'Rows');
    table.innerHTML = '';
    if (page == 'batches') {
        sortBatches();
    }
    for (let i = 0; i < records.length; i++) {
        let record = records[i];
        if (!matchesFilter(page, record)) {
            continue;
        }
        let row = table.insertRow();
        if (page == 'books') {
            addCell(row, record.title);
            addCell(row, record.author);
            addCell(row, getName('categories', record.categoryId));
            addCell(row, getName('locations', record.locationId));
            addCell(row, getName('staff', record.staffId));
            let status = addCell(row, record.status);
            status.className = 'status-' + record.status;
            addCell(row, record.qty);
        }
        if (page == 'categories' || page == 'locations' || page == 'suppliers') {
            addCell(row, record.name);
        }
        if (page == 'staff') {
            addCell(row, record.name);
            addCell(row, getName('locations', record.locationId));
            addCell(row, record.username);
            addCell(row, '••••••');
        }
        if (page == 'batches') {
            addCell(row, getName('suppliers', record.supplierId));
            addCell(row, record.date);
            addCell(row, record.qty);
            addCell(row, '₱' + record.cost.toFixed(2));
        }
        let actions = row.insertCell();
        let edit = document.createElement('button');
        edit.className = 'small-button';
        edit.textContent = 'Edit';
        edit.onclick = function() {
            openEditor(page, i);
        };
        actions.appendChild(edit);
        actions.append(' ');

        let remove = document.createElement('button');
        remove.className = 'small-button delete-button';
        remove.textContent = 'Delete';
        remove.onclick = function() {
            deleteRecord(page, i);
        };
        actions.appendChild(remove);
    }
    document.getElementById(page + 'Empty').hidden = table.rows.length != 0;
}

function openEditor(page, index) {
    editIndex = index;
    updateChoices();
    let form = document.getElementById(page + 'Form');
    form.reset();
    if (index != -1) {
        let record = inventory[page][index];
        for (let i = 0; i < form.elements.length; i++) {
            let field = form.elements[i];
            if (field.name != '') {
                field.value = record[field.name];
            }
        }
    }
    document.getElementById(page + 'Editor').showModal();
}

function inputValue(id) {
    return document.getElementById(id).value.trim();
}

function saveRecord(event, page) {
    event.preventDefault();
    let record;
    if (page == 'books') {
        record = {
            title: inputValue('books_title'),
            author: inputValue('books_author'),
            categoryId: Number(inputValue('books_categoryId')),
            locationId: Number(inputValue('books_locationId')),
            staffId: Number(inputValue('books_staffId')),
            status: inputValue('books_status'),
            qty: Number(inputValue('books_qty'))
        };
    }
    if (page == 'categories' || page == 'locations' || page == 'suppliers') {
        record = { name: inputValue(page + '_name') };
    }
    if (page == 'staff') {
        record = {
            name: inputValue('staff_name'),
            locationId: Number(inputValue('staff_locationId')),
            username: inputValue('staff_username'),
            password: inputValue('staff_password')
        };
    }
    if (page == 'batches') {
        record = {
            supplierId: Number(inputValue('batches_supplierId')),
            date: inputValue('batches_date'),
            qty: Number(inputValue('batches_qty')),
            cost: Number(inputValue('batches_cost'))
        };
    }
    for (let key in record) {
        if (record[key] === '') {
            alert('Please fill in all fields.');
            return;
        }
    }
    if (page == 'staff') {
        for (let i = 0; i < inventory.staff.length; i++) {
            if (i != editIndex && inventory.staff[i].username == record.username) {
                alert('This username is already used.');
                return;
            }
        }
    }
    if (editIndex == -1) {
        record.id = nextId;
        nextId++;
        inventory[page].push(record);
    } else {
        record.id = inventory[page][editIndex].id;
        inventory[page][editIndex] = record;
    }
    document.getElementById(page + 'Editor').close();
    updateChoices();
    showRecords(page);
}

function isUsed(page, id) {
    for (let i = 0; i < inventory.books.length; i++) {
        let book = inventory.books[i];
        if (page === 'categories' && book.categoryId === id) return true;
        if (page === 'locations' && book.locationId === id) return true;
        if (page === 'staff' && book.staffId === id) return true;
    }
    for (let i = 0; i < inventory.staff.length; i++) {
        if (page === 'locations' && inventory.staff[i].locationId === id) return true;
    }
    for (let i = 0; i < inventory.batches.length; i++) {
        if (page === 'suppliers' && inventory.batches[i].supplierId === id) return true;
    }
    return false;
}

function deleteRecord(page, index) {
    if (isUsed(page, inventory[page][index].id)) {
        alert('This record is still in use. Reassign the related records first.');
        return;
    }
    if (page === 'staff' && inventory.staff.length === 1) {
        alert('Keep at least one staff account.');
        return;
    }
    if (confirm('Delete this record?')) {
        inventory[page].splice(index, 1);
        updateChoices();
        showRecords(page);
    }
}

function sortBatches() {
    let batches = inventory.batches;
    for (let i = 0; i < batches.length; i++) {
        for (let j = i + 1; j < batches.length; j++) {
            if (batches[j].date > batches[i].date) {
                let temp = batches[i];
                batches[i] = batches[j];
                batches[j] = temp;
            }
        }
    }
}

function addListItem(list, text) {
    let item = document.createElement('li');
    item.textContent = text;
    list.appendChild(item);
}

function showDashboard() {
    let summary = { copies: 0, Available: 0, Borrowed: 0, Reserved: 0, Lost: 0 };
    let lowStock = document.getElementById('lowStock');
    let recent = document.getElementById('recentBatches');
    lowStock.innerHTML = '';
    recent.innerHTML = '';
    for (let i = 0; i < inventory.books.length; i++) {
        let book = inventory.books[i];
        summary.copies = summary.copies + book.qty;
        if (book.status == 'Available') {
            summary.Available++;
        } else if (book.status == 'Borrowed') {
            summary.Borrowed++;
        } else if (book.status == 'Reserved') {
            summary.Reserved++;
        } else if (book.status == 'Lost') {
            summary.Lost++;
        }
        if (book.qty <= 2) addListItem(lowStock, book.title + ' — ' + book.qty + ' left');
    }
    document.getElementById('totalBooks').textContent = inventory.books.length;
    document.getElementById('totalCopies').textContent = summary.copies;
    document.getElementById('available').textContent = summary.Available;
    document.getElementById('borrowed').textContent = summary.Borrowed;
    document.getElementById('reserved').textContent = summary.Reserved;
    document.getElementById('lost').textContent = summary.Lost;
    sortBatches();
    for (let i = 0; i < inventory.batches.length && i < 5; i++) {
        let batch = inventory.batches[i];
        addListItem(recent, batch.date + ' — ' + getName('suppliers', batch.supplierId) + ' — ' + batch.qty + ' pcs');
    }
    if (lowStock.children.length === 0) addListItem(lowStock, 'All books are stocked.');
    if (recent.children.length === 0) addListItem(recent, 'No deliveries yet.');
}
