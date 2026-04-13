"use strict";
// КЛАСС 1: КНИГА
class Book {
    constructor(title, author) {
        this.id = Book.nextId++;
        this.title = title;
        this.author = author;
        this.createdAt = new Date();
    }
    getFullInfo() {
        return `"${this.title}" - ${this.author} (ID: ${this.id})`;
    }
}
Book.nextId = 1;
// КЛАСС 2: ХРАНИЛИЩЕ
class BookStorage {
    constructor() {
        this.books = [];
    }
    addBook(book) {
        this.books.push(book);
    }
    getBooks() {
        return [...this.books];
    }
    getCount() {
        return this.books.length;
    }
    exists(title, author) {
        const normalizedTitle = this.normalize(title);
        const normalizedAuthor = this.normalize(author);
        return this.books.some(book => book.title === normalizedTitle &&
            book.author === normalizedAuthor);
    }
    normalize(str) {
        return str.trim().replace(/\s+/g, ' ');
    }
}
// КЛАСС 3: UI ПРИЛОЖЕНИЯ
class BookApp {
    constructor(storage) {
        this.storage = storage;
        this.titleInput = document.getElementById('bookTitle');
        this.authorInput = document.getElementById('bookAuthor');
        this.addButton = document.getElementById('addBookBtn');
        this.errorDiv = document.getElementById('errorMessage');
        this.counterSpan = document.getElementById('bookCounter');
        this.booksContainer = document.getElementById('booksContainer');
        this.addButton.addEventListener('click', () => this.handleAdd());
        this.titleInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter')
                this.handleAdd();
        });
        this.authorInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter')
                this.handleAdd();
        });
        this.render();
    }
    normalize(str) {
        return str.trim().replace(/\s+/g, ' ');
    }
    showError(msg) {
        this.errorDiv.textContent = msg;
        this.errorDiv.classList.add('show');
        setTimeout(() => {
            this.errorDiv.classList.remove('show');
        }, 3000);
    }
    hideError() {
        this.errorDiv.classList.remove('show');
    }
    validate(title, author) {
        if (!title.trim()) {
            this.showError('❌ Ошибка: Введите название книги');
            return false;
        }
        if (!author.trim()) {
            this.showError('❌ Ошибка: Введите автора книги');
            return false;
        }
        return true;
    }
    handleAdd() {
        const rawTitle = this.titleInput.value;
        const rawAuthor = this.authorInput.value;
        if (!this.validate(rawTitle, rawAuthor)) {
            return;
        }
        const title = this.normalize(rawTitle);
        const author = this.normalize(rawAuthor);
        if (this.storage.exists(title, author)) {
            this.showError(`⚠️ Книга "${title}" автора "${author}" уже есть в списке`);
            return;
        }
        const book = new Book(title, author);
        this.storage.addBook(book);
        this.titleInput.value = '';
        this.authorInput.value = '';
        this.hideError();
        this.render();
        this.titleInput.focus();
    }
    updateCounter() {
        this.counterSpan.textContent = this.storage.getCount().toString();
    }
    render() {
        this.updateCounter();
        const books = this.storage.getBooks();
        if (books.length === 0) {
            this.booksContainer.innerHTML = '<div class="empty-state">📭 Библиотека пуста. Добавьте первую книгу!</div>';
            return;
        }
        this.booksContainer.innerHTML = books.map(book => this.createCard(book)).join('');
    }
    createCard(book) {
        return `
            <div class="book-card">
                <div class="book-title">📖 ${this.escape(book.title)}</div>
                <div class="book-author">✍️ ${this.escape(book.author)}</div>
                <div class="book-id">🆔 ID: ${book.id}</div>
            </div>
        `;
    }
    escape(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}
// ЗАПУСК
const storage = new BookStorage();
const app = new BookApp(storage);