const ALLOWED_TYPES = ['text/csv'];
const NUM_MS_IN_DAY = 86400000;
const LOCALE = 'en-US';
const CSV_COLUMN_HEADERS = {
    rating: "My Rating",
    numberOfPages: "Number of Pages",
    author: "Author",
    dateRead: "Date Read",
    dateAdded: "Date Added"
}

document.getElementById('csvInput').addEventListener('change', function (event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) return;

    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            createStats(results);
        }
    });
});

function createStats(results) {
    if (results.errors.length !== 0) {
        alert("An error occurred parsing the csv, please try again.");
        return;
    }

    const collector = {
        rating: {
            sum: 0,
            count: 0,
            top: 0,
            low: 0,
            breakdown: Object.create(null),
            update: function(book) {
                const rating = Number(book[CSV_COLUMN_HEADERS.rating]);
                if (!rating) return;

                if (rating > 0) {
                    this.sum += rating;
                    this.count += 1;
                    if (this.count === 1 || rating > this.top) this.top = rating;
                    if (this.count === 1 || rating < this.low) this.low = rating;
                    this.breakdown[rating] = (this.breakdown[rating] ?? 0) + 1;
                }
            },
            finalize: function() {
                let averageRating = 0;
                if (this.count > 0) {
                    averageRating = this.sum / this.count;
                }
                const ratingBreakdown = Object.fromEntries(Object.entries(this.breakdown).sort(([a], [b]) => Number(a) - Number(b)));
                const topRating = this.count > 0 ? this.top : 0;
                const lowRating = this.count > 0 ? this.low : 0;

                return {
                    averageRating: averageRating,
                    topRating: topRating,
                    lowRating: lowRating,
                    ratingBreakdown: ratingBreakdown
                };
            }
        },
        page: {
            sum: 0,
            count: 0,
            longest: 0,
            shortest: 0,
            update: function(book) {
                const pages = Number(book[CSV_COLUMN_HEADERS.numberOfPages]);
                if (!pages) return;

                if (pages > 0) {
                    this.sum += pages;
                    this.count += 1;
                    if (this.count === 1 || pages > this.longest) this.longest = pages;
                    if (this.count === 1 || pages < this.shortest) this.shortest = pages;
                }
            },
            finalize: function() {
                let averagePages = 0;
                if (this.count > 0) {
                    averagePages = this.sum / this.count;
                }

                return {
                    totalPages: this.sum,
                    longestPages: this.longest,
                    shortestPages: this.shortest,
                    averagePages: averagePages,
                    totalBooks: this.count
                }
            }
        },
        author: {
            breakdown: Object.create(null),
            update: function(book) {
                const author = book[CSV_COLUMN_HEADERS.author];
                if (!author) return;

                this.breakdown[author] = (this.breakdown[author] ?? 0) + 1;
            },
            finalize: function() {
                return {
                    authorBreakdown: Object.fromEntries(Object.entries(this.breakdown).sort(([, a], [, b]) => b - a)),
                    totalAuthors: Object.keys(this.breakdown).length
                }
            }
        },
        speed: {
            speed: 0,
            count: 0,
            breakdown: Object.create(null),
            update: function(book) {
                const dateRead = book[CSV_COLUMN_HEADERS.dateRead];
                const dateAdded = book[CSV_COLUMN_HEADERS.dateAdded];
                if (!dateAdded || !dateRead) return;

                const dateReadAsDate = parseLocalDate(dateRead);
                const dateAddedAsDate = parseLocalDate(dateAdded);
                if (!dateReadAsDate || !dateAddedAsDate) return;

                const days = Math.round(Math.abs(dateReadAsDate - dateAddedAsDate) / NUM_MS_IN_DAY);

                if (days >= 0) {
                    this.speed += days;
                    this.count += 1;
                    const month = dateReadAsDate.toLocaleString(LOCALE, { month: 'long' });
                    this.breakdown[month] = (this.breakdown[month] ?? 0) + 1;
                }
            },
            finalize: function() {
                let averageSpeed = 0;
                if (this.count > 0) {
                    averageSpeed = this.speed / this.count;
                }

                return {
                    monthsBreakdown: Object.fromEntries(Object.entries(this.breakdown).sort(([, a], [, b]) => b - a)),
                    averageSpeed: averageSpeed
                }
            }
        },
        update: function(book) {
            this.rating.update(book);
            this.page.update(book);
            this.author.update(book);
            this.speed.update(book);
        },
        finalize: function() {
            return {
                ratingStats: this.rating.finalize(),
                pageStats: this.page.finalize(),
                authorStats: this.author.finalize(),
                speedStats: this.speed.finalize()
            }
        }
    };

    for (const book of results.data) {
        collector.update(book);
    }

    const targetContainer = document.getElementById('output');
    renderStatsOutput(collector.finalize(), targetContainer);
}

function parseLocalDate(dateStr) {
    if (typeof dateStr !== "string") return null;
    const parts = dateStr.trim().split(/[/ -]/).map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

    const [year, month, day] = parts;
    const date = new Date(year, month - 1, day);
    return Number.isNaN(date.getTime()) ? null : date;
}

function formatNumber(val, decimals = 0) {
    if (typeof val !== "number" || Number.isNaN(val)) return "-";
    return val.toLocaleString(LOCALE, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    })
}

function renderBreakdownList(breakdownObj, unitLabel = "", breakdownLabel = "") {
    const container = el("div", null, "mt-3 pt-2");
    if (breakdownLabel) {
        container.append(
            el("h3", breakdownLabel, "h5 text-body-secondary mb-2")
        );
    }

    const ul = el("ul", null, "list-group list-group-flush overflow-auto");
    for (const [key, count] of Object.entries(breakdownObj || {})) {
        const li = el("li", null, "list-group-item d-flex justify-content-between align-items-center px-0");
        const nameSpan = el("span", key, "text-break me-2");
        const countText = unitLabel ? `${formatNumber(count)} ${unitLabel}` : formatNumber(count);
        const countSpan = el("span", countText, "badge text-bg-secondary rounded-pill");

        li.append(nameSpan, countSpan);
        ul.append(li);
    }

    container.append(ul);
    return container;
}

function createStatCard(title, rows, breakdownLabel, breakdownObj, unitLabel) {
    const col = el("div", null, "col-12 col-md-6");
    const card = el("div", null, "card h-100 shadow-sm");
    const body = el("div", null, "card-body");

    body.append(el("h2", title, "h4 card-title mb-3"));

    const dl = el("dl", null, "row mb-2");
    for (const [label, value] of rows) {
        dl.append(
            el("dt", label, "col-7 text-body-secondary fw-normal"),
            el("dd", value, "col-5 text-end fw-semibold mb-1")
        );
    }
    body.append(dl);

    if (breakdownObj && Object.keys(breakdownObj).length > 0) {
        body.append(renderBreakdownList(breakdownObj, unitLabel, breakdownLabel));
    }

    card.append(body);
    col.append(card);
    return col;
}

function renderStatsOutput(stats, targetContainer) {
    const grid = el("div", null, "row g-3 my-3");
    const r = stats.ratingStats || {};
    const p = stats.pageStats || {};
    const a = stats.authorStats || {};
    const s = stats.speedStats || {};

    grid.append(
        createStatCard(
            "Ratings",
            [
                ["Average Rating", `${formatNumber(r.averageRating, 2)} stars`],
                ["Top Rating", `${formatNumber(r.topRating, 2)} stars`],
                ["Lowest Rating", `${formatNumber(r.lowRating, 2)} stars`],
            ],
            "Number of Books per Rating",
            r.ratingBreakdown,
            "books"
        ),
        createStatCard(
            "Pages & Books",
            [
                ["Total Books", `${formatNumber(p.totalBooks)} books`],
                ["Total Pages", `${formatNumber(p.totalPages)} pages`],
                ["Average Pages", `${formatNumber(p.averagePages, 1)} pages`],
                ["Longest Book", `${formatNumber(p.longestPages)} pages`],
                ["Shortest Book", `${formatNumber(p.shortestPages)} pages`],
            ],
            null
        ),
        createStatCard(
            "Authors",
            [["Unique Authors", `${formatNumber(a.totalAuthors)} authors`]],
            "Top Authors by Number of Books Read",
            Object.fromEntries(Object.entries((a.authorBreakdown || {})).slice(0, 5)),
            "books"
        ),
        createStatCard(
            "Reading Speed",
            [["Average Speed", `${formatNumber(s.averageSpeed, 1)} days`]],
            "Top Months by Number of Books Read",
            s.monthsBreakdown,
            "books"
        )
    );

    targetContainer.replaceChildren(grid);
}
