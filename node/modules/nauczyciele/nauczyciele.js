import app from '../app.js';
import dbNauczyciele from './dbNauczyciele.js';

const routerNauczyciel = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /nauczyciele/list');
		req.session.selectedSchoolId = null;
		req.session.selectedSchoolName = 'Wybierz szkołę';
		app.pageBegin(res).then(() => {
			dbNauczyciele.getAll().then(nauczyciele => {
				if (req.query.dodajNauczyciela) {
					res.write('<h2>' + req.query.dodajNauczyciela + '</h2>\n');
				}
				res.write('<h2>Lista nauczycieli:</h2>\n');
				if (nauczyciele.length) {
					nauczyciele.forEach(nauczyciel => {
						res.write(`<p><a href="/nauczyciele/details/${nauczyciel.id}">${nauczyciel.imie} ${nauczyciel.nazwisko}</a></p>\n`);
					});
				} else {
					res.write('<p>brak nauczycieli</p>\n');
				}
				res.write('<p><a class="btn" href="/nauczyciele/add">Dodaj nauczyciela</a></p>\n');
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.get('/details/:id', (req, res) => {
		console.log('\nGET /nauczyciele/details/:id');
		app.pageBegin(res).then(() => {
			dbNauczyciele.getById(req.params.id).then(nauczyciel => {
				nauczyciel = nauczyciel[0];
				if (req.query.dodajNauczyciela) {
					res.write('<h2>' + req.query.dodajNauczyciela + '</h2>\n');
				}
				res.write(`<h2>Szczegóły nauczyciela</h2>
					<p><span>id:</span><span>${nauczyciel.id}</span></p>
					<p><span>imię:</span><span>${nauczyciel.imie}</span></p>
					<p><span>nazwisko:</span><span>${nauczyciel.nazwisko}</span></p>
					<p><span>email:</span><span>${nauczyciel.email}</span></p>
					<p><span>telefon:</span><span>${nauczyciel.telefon}</span></p>
					<p>
						${app.btnUsun(`/nauczyciele/delete/${nauczyciel.id}`)}
						<a class="btn" href="/nauczyciele/update/${nauczyciel.id}">Edytuj</a>
					</p>\n`);
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.get('/add', (req, res) => {
		console.log('\nGET /nauczyciele/add');
		app.pageBegin(res).then(() => {
			res.write(`<h2>Dodaj nauczyciela</h2>
			<form method="post" action="/nauczyciele/add">
				<label for="imie">imię</label><input type="text" name="imie" id="imie" /><br/>
				<label for="nazwisko">nazwisko</label><input type="text" name="nazwisko" id="nazwisko" /><br/>
				<label for="email">email</label><input type="text" name="email" id="email" /><br/>
				<label for="telefon">telefon</label><input type="text" name="telefon" id="telefon" /><br/>
				${app.btnAnuluj} ${app.btnDodaj}<br/>
			</form>\n`);
			app.pageEnd(res);
		});
	})
	.post('/add', (req, res) => {
		console.log('POST /nauczyciele/add');
		var dane = {
			'imie': req.body.imie,
			'nazwisko': req.body.nazwisko,
			'email': req.body.email,
			'telefon': req.body.telefon,
		};
		if (req.body.id_przedmiotu) {
			dane.id_przedmiotu = req.body.id_przedmiotu;
		}
		if (req.body.id_szkoly) {
			dane.id_szkoly = req.body.id_szkoly;
		}
		dbNauczyciele.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Nauczyciel został dodany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/nauczyciele/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /nauczyciele/update/:id');
		app.pageBegin(res).then(() => {
			dbNauczyciele.getById(req.params.id).then(nauczyciel => {
				nauczyciel = nauczyciel[0];
				res.write(`<h2>Edytuj nauczyciela</h2>
				<form method="post" action="/nauczyciele/update">
					<input type="hidden" name="id" value="${req.params.id || ''}" />
					<label for="imie">imię</label><input type="text" name="imie" id="imie" value="${nauczyciel.imie}" /><br/>
					<label for="nazwisko">nazwisko</label><input type="text" name="nazwisko" id="nazwisko" value="${nauczyciel.nazwisko}" /><br/>
					<label for="email">email</label><input type="text" name="email" id="email" value="${nauczyciel.email}" /><br/>
					<label for="telefon">telefon</label><input type="text" name="telefon" id="telefon" value="${nauczyciel.telefon}" /><br/>
					${app.btnAnuluj} ${app.btnZapisz}<br/>
				</form>\n`);
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/update', (req, res) => {
		console.log('POST /nauczyciele/update');
		var dane = {
			'imie': req.body.imie,
			'nazwisko': req.body.nazwisko,
			'email': req.body.email,
			'telefon': req.body.telefon,
			// 'id_przedmiotu': req.body.id_przedmiotu,
			// 'id_szkoly': req.body.id_szkoly
		};
		dbNauczyciele.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Nauczyciel został zaktualizowany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/nauczyciele/list');
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /nauczyciele/delete/:id');
		dbNauczyciele.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Nauczyciel został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/nauczyciele/list');
			});
	})
	.get('/szkola/list', (req, res) => {
		console.log('\nGET /nauczyciele/szkola/list');
		if (!req.session.selectedSchoolId) {
			return res.redirect('/nauczyciele/list');
		}
		app.pageBegin(res).then(() => {
			dbNauczyciele.getAll(req.session.selectedSchoolId).then(nauczyciele => {
				if (req.query.dodajNauczyciela) {
					res.write('<h2>' + req.query.dodajNauczyciela + '</h2>\n');
				}
				res.write('<h2>Lista nauczycieli:</h2>\n');
				if (nauczyciele.length) {
					nauczyciele.forEach(nauczyciel => {
						res.write(`<p>
							${nauczyciel.imie} ${nauczyciel.nazwisko} &nbsp; &nbsp;
							<i class="fas fa-trash" style="cursor: pointer;" onclick="if(confirm('Czy na pewno usunąć nauczyciela ze szkoły?')) { window.location='/nauczyciele/szkola/delete/${nauczyciel.id}'; }"> </i>
						</p>\n`);
					});
				} else {
					res.write('<p>brak nauczycieli</p>\n');
				}
				res.write('<p><input type="button" value="Dodaj nauczyciela" onclick="window.location=\'/nauczyciele/szkola/add\'" /></p>\n');
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.get('/szkola/add', (req, res) => {
		console.log('\nGET /nauczyciele/szkola/add');
		app.pageBegin(res).then(() => {
			dbNauczyciele.getSelect(0, 0, 'name="id_nauczyciela" id="id_nauczyciela"').then(nauczyciele => {
				res.write(`<h2>Dodaj nauczyciela</h2>
					<form method="post" action="/nauczyciele/szkola/add">
						${nauczyciele}<br/>
						${app.btnAnuluj} ${app.btnDodaj}<br/>
					</form>\n`);
			}).catch(err => {
				app.addError(res, err);
			}).finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/szkola/add', (req, res) => {
		console.log('POST /nauczyciele/szkola/add');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_nauczyciela': req.body.id_nauczyciela,
		};
		dbNauczyciele.addToSzkola(dane)
			.then(result => {
				app.addSuccess(res, 'Nauczyciel został dodany do szkoły!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/nauczyciele/szkola/list');
			});
	})
	.get('/szkola/delete/:id_nauczyciela', (req, res) => {
		console.log('\nGET /nauczyciele/szkola/delete/:id_nauczyciela');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_nauczyciela': req.params.id_nauczyciela,
		};
		dbNauczyciele.deleteFromSzkola(dane)
			.then(result => {
				app.addSuccess(res, 'Nauczyciel został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/nauczyciele/szkola/list');
			});
	});

app.app.use('/nauczyciele', routerNauczyciel);

async function getNauczycieleSelect(selectedId = '') {
	const nauczyciele = await dbNauczyciele.getAll();
	let html = '<select name="id_nauczyciela">\n';
	html += '<option value="">-- wybierz nauczyciela --</option>\n';
	nauczyciele.forEach(nauczyciel => {
		const selected = nauczyciel.id == selectedId ? ' selected' : '';
		html += `<option value="${nauczyciel.id}"${selected}>${nauczyciel.imie} ${nauczyciel.nazwisko}</option>\n`;
	});
	html += '</select>';
	return html;
}

export { getNauczycieleSelect };

/* CREATE TABLE nauczyciele (
	id INT AUTO_INCREMENT PRIMARY KEY,
	imie VARCHAR(50) NOT NULL,
	nazwisko VARCHAR(50) NOT NULL,
	telefon VARCHAR(20),
	email VARCHAR(100)
); */
/* CREATE TABLE szkoly ( -- id_szkoly, id_nauczyciela
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(100) NOT NULL,
	adres VARCHAR(200),
	telefon VARCHAR(20),
	email VARCHAR(100),
	www VARCHAR(100),
	id_dyrektora INT DEFAULT NULL,
	FOREIGN KEY (id_dyrektora) REFERENCES nauczyciele(id)
); */
/* CREATE TABLE szkoly_nauczyciele ( -- id_szkoly, id_nauczyciela
	id_szkoly INT,
	id_nauczyciela INT,
	PRIMARY KEY (id_szkoly, id_nauczyciela),
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_nauczyciela) REFERENCES nauczyciele(id)
); */
/* CREATE TABLE lekcje ( -- id_szkoly, id_klasy, id_przedmiotu, id_sali, id_nauczyciela
	id INT AUTO_INCREMENT PRIMARY KEY,
	godzina_lekcyjna INT,
	data DATETIME,
	id_szkoly INT,
	id_klasy INT,
	id_przedmiotu INT,
	id_sali INT,
	id_nauczyciela INT,
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_klasy) REFERENCES klasy(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id),
	FOREIGN KEY (id_sali) REFERENCES sale(id),
	FOREIGN KEY (id_nauczyciela) REFERENCES nauczyciele(id)
); */
/* CREATE TABLE oceny ( -- id_ucznia, id_przedmiotu, id_nauczyciela
	id INT AUTO_INCREMENT PRIMARY KEY,
	wartosc DECIMAL(3,1),
	opis TEXT,
	data DATE,
	id_ucznia INT,
	id_przedmiotu INT,
	id_nauczyciela INT,
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id),
	FOREIGN KEY (id_nauczyciela) REFERENCES nauczyciele(id)
); */
