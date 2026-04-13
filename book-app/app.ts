// КЛАСС 1: КНИГА
class Book {
    private static nextId: number = 1;
    public readonly id: number;
    public readonly title: string;
    public readonly author: string;
    public readonly createdAt: Date;

    constructor(title: string, author: string) {
        this.id = Book.nextId++;
        this.title = title;
        this.author = author;
        this.createdAt = new Date();
    }

    public getFullInfo(): string {
        return `"${this.title}" - ${this.author} (ID: ${this.id})`;
    }
}

// КЛАСС 2: ХРАНИЛИЩЕ
class BookStorage {
    private books: Book[] = [];

    public addBook(book: Book): void {
        this.books.push(book);
    }

    public getBooks(): Book[] {
        return [...this.books];
    }

    public getCount(): number {
        return this.books.length;
    }

    public exists(title: string, author: string): boolean {
        const normalizedTitle = this.normalize(title);
        const normalizedAuthor = this.normalize(author);
        
        return this.books.some(book => 
            book.title === normalizedTitle && 
            book.author === normalizedAuthor
        );
    }

    private normalize(str: string): string {
        return str.trim().replace(/\s+/g, ' ');
    }
}

// КЛАСС 3: UI ПРИЛОЖЕНИЯ
class BookApp {
    private titleInput: HTMLInputElement;
    private authorInput: HTMLInputElement;
    private addButton: HTMLButtonElement;
    private errorDiv: HTMLElement;
    private counterSpan: HTMLElement;
    private booksContainer: HTMLElement;
    private storage: BookStorage;

    constructor(storage: BookStorage) {
        this.storage = storage;
        
        this.titleInput = document.getElementById('bookTitle') as HTMLInputElement;
        this.authorInput = document.getElementById('bookAuthor') as HTMLInputElement;
        this.addButton = document.getElementById('addBookBtn') as HTMLButtonElement;
        this.errorDiv = document.getElementById('errorMessage') as HTMLElement;
        this.counterSpan = document.getElementById('bookCounter') as HTMLElement;
        this.booksContainer = document.getElementById('booksContainer') as HTMLElement;
        
        this.addButton.addEventListener('click', () => this.handleAdd());
        
        this.titleInput.addEventListener('keypress', (e: KeyboardEvent) => {
            if (e.key === 'Enter') this.handleAdd();
        });
        
        this.authorInput.addEventListener('keypress', (e: KeyboardEvent) => {
            if (e.key === 'Enter') this.handleAdd();
        });
        
        this.render();
    }

    private normalize(str: string): string {
        return str.trim().replace(/\s+/g, ' ');
    }

    private showError(msg: string): void {
        this.errorDiv.textContent = msg;
        this.errorDiv.classList.add('show');
        setTimeout(() => {
            this.errorDiv.classList.remove('show');
        }, 3000);
    }

    private hideError(): void {
        this.errorDiv.classList.remove('show');
    }

    private validate(title: string, author: string): boolean {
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

    private handleAdd(): void {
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

    private updateCounter(): void {
        this.counterSpan.textContent = this.storage.getCount().toString();
    }

    private render(): void {
        this.updateCounter();
        
        const books = this.storage.getBooks();
        
        if (books.length === 0) {
            this.booksContainer.innerHTML = '<div class="empty-state">📭 Библиотека пуста. Добавьте первую книгу!</div>';
            return;
        }
        
        this.booksContainer.innerHTML = books.map(book => this.createCard(book)).join('');
    }

    private createCard(book: Book): string {
        return `
            <div class="book-card">
                <div class="book-title">📖 ${this.escape(book.title)}</div>
                <div class="book-author">✍️ ${this.escape(book.author)}</div>
                <div class="book-id">🆔 ID: ${book.id}</div>
            </div>
        `;
    }

    private escape(str: string): string {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
}

// ЗАПУСК
const storage = new BookStorage();
const app = new BookApp(storage);