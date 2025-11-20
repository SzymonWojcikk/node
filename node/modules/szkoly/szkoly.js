import app from '../app.js';
import dbSzkoly from './dbSzkoly.js';
import dbNauczyciele from '../nauczyciele/dbNauczyciele.js';

const routerSzkola = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /szkoly/list');
		app.pageBegin(res).then(() => {
			dbSzkoly.getAll().then(szkoly => {
				if (req.query.dodajSzkole) {
					res.write('<h>' + req.query.dodajSzkole + '</h2>\n');
				}
				res.write('<h2>Lista szkół:</h2>\n');
				if (szkoly.length) {
					szkoly.forEach(szkola => {
						res.write(`<p><a href="/szkoly/select/${szkola.id}">${szkola.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak szkół</p>\n');
				}
				res.write('<p><a class="btn" href="/szkoly/add">Dodaj szkołę</a></p>\n');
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
	.get('/details', (req, res) => {
		console.log('\nGET /szkoly/details');
		// req.session.selectedSchoolId && console.log('\n\treq.session.selectedSchoolId:', req.session.selectedSchoolId);
		// req.session.selectedSchoolName && console.log('\n\treq.session.selectedSchoolName:', req.session.selectedSchoolName);
		app.pageBegin(res).then(() => {
			if (!req.session.selectedSchoolId || req.session.selectedSchoolId === 'undefined' || req.session.selectedSchoolId === undefined) {
				res.write('Wybierz szkołę\n');
				app.pageEnd(res);
				return;
			}

			dbSzkoly.getById(req.session.selectedSchoolId)
				.then(szkoly => {
					szkoly = szkoly[0];
					req.session.selectedSchoolId = szkoly.id;
					req.session.selectedSchoolName = szkoly.nazwa;
					res.write(`<h2>Szczegóły szkoły: ${szkoly.nazwa}</h2>
						<p><span>id:</span><span>${szkoly.id}</span></p>
						<p><span>nazwa:</span><span>${szkoly.nazwa}</span></p>
						<p><span>adres:</span><span>${szkoly.adres}</span></p>
						<p><span>telefon:</span><span>${szkoly.telefon}</span></p>
						<p><span>email:</span><span>${szkoly.email}</span></p>
						<p><span>www:</span><span>${szkoly.www}</span></p>
						<p><span>Dyrektor:</span><span>${szkoly.imie} ${szkoly.nazwisko}</span></p>
						<p>
							${app.btnUsun(`/szkoly/delete/${szkoly.id}`)}
							<a class="btn" href="/szkoly/update">Edytuj</a>
						</p>`);
				})
				.catch(err => {
					app.addError(res, err);
					req.session.selectedSchoolId = '';
					req.session.selectedSchoolName = '';
				})
				.finally(() => {
					app.pageEnd(res);
				});
		})
	})
	.get('/add', (req, res) => {
		console.log('\nGET /szkoly/add');
		app.pageBegin(res).then(() => {
			dbNauczyciele.getSelect(0, 'name="id_dyrektora" id="id_dyrektora"').then(nauczyciele => {
				res.write(`<h2>Dodaj szkołę</h2>
				<form method="post" action="/szkoly/add">
					<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" /><br/>
					<label for="adres">adres</label><input type="text" name="adres" id="adres" /><br/>
					<label for="telefon">telefon</label><input type="text" name="telefon" id="telefon" /><br/>
					<label for="email">email</label><input type="text" name="email" id="email" /><br/>
					<label for="www">www</label><input type="text" name="www" id="www" /><br/>
					<label for="id_dyrektora">Dyrektor</label>
					${nauczyciele}<br/>
					${app.btnAnuluj} ${app.btnDodaj}<br/>
				</form>\n`);
			})
			.catch(error => {
				app.addError(res, error, 'Błąd pobierania listy nauczycieli');
			})
			.finally(() => {
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/add', (req, res) => {
		console.log('\nPOST /szkoly/add');
		var dane = {
			'nazwa': req.body.nazwa,
			'adres': req.body.adres,
			'telefon': req.body.telefon,
			'email': req.body.email,
			'www': req.body.www,
			'id_dyrektora': req.body.id_nauczyciela,
		};
		dbSzkoly.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Szkoła została dodana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/szkoly/list');
			});
	})
	.get('/update', (req, res) => {
		console.log('\nGET /szkoly/update ', req.session.selectedSchoolId);
		app.pageBegin(res).then(() => {
			dbSzkoly.getById(req.session.selectedSchoolId).then(szkola => {
				szkola = szkola[0];
				dbNauczyciele.getSelect(req.session.selectedSchoolId, szkola.id_dyrektora, 'name="id_dyrektora" id="id_dyrektora"').then(nauczycieleSelect => {
					res.write(`<h2>Edytuj szkołę: ${szkola.nazwa}</h2>
					<form method="post" action="/szkoly/update">
						<label for="nazwa">nazwa</label>
							<input type="text" name="nazwa" id="nazwa" value="${szkola.nazwa}" /><br/>
						<label for="adres">adres</label>
							<input type="text" name="adres" id="adres" value="${szkola.adres}" /><br/>
						<label for="telefon">telefon</label>
							<input type="text" name="telefon" id="telefon" value="${szkola.telefon}" /><br/>
						<label for="email">email</label>
							<input type="text" name="email" id="email" value="${szkola.email}" /><br/>
						<label for="www">www</label>
							<input type="text" name="www" id="www" value="${szkola.www}" /><br/>
						<label for="id_dyrektora">Dyrektor</label>
							${nauczycieleSelect}<br/>
						${app.btnAnuluj} ${app.btnZapisz}
					</form>`);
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
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/update', (req, res) => {
		console.log('\nPOST /szkoly/update ', req.session.selectedSchoolId);
		const dane = {
			nazwa: req.body.nazwa,
			adres: req.body.adres,
			telefon: req.body.telefon,
			email: req.body.email,
			www: req.body.www,
		};
		if (req.body.id_dyrektora) {
			dane.id_dyrektora = req.body.id_dyrektora;
		}
		// console.log('dane do update:', dane);
		dbSzkoly.update(req.session.selectedSchoolId, dane)
			.then(result => {
				app.addSuccess(res, 'Szkoła została zaktualizowana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/szkoly/details');
			});
	})
	.get('/select/', (req, res) => {
		console.log('\nGET /szkoly/select/');
		req.session.selectedSchoolId = '';
		req.session.selectedSchoolName = 'Wybierz szkołę';
		res.redirect('/szkoly/list');
	})
	.get('/select/:id', (req, res) => {
		console.log('\nGET /szkoly/select/:id ', req.params.id);
		dbSzkoly.getById(req.params.id)
			.then(szkola => {
				szkola = szkola[0];
				req.session.selectedSchoolId = req.params.id;
				req.session.selectedSchoolName = szkola.nazwa;
			})
			.catch(err => {
				app.addError(res, err, true);
				req.session.selectedSchoolId = '';
				req.session.selectedSchoolName = '';
			})
			.finally(() => {
				res.redirect('/szkoly/details');
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /szkoly/delete/:id ', req.params.id);
		dbSzkoly.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Szkoła została usunięta!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/szkoly/list');
			});
	});

app.app.use('/szkoly', routerSzkola);

/* CREATE TABLE szkoly ( -- id_nauczyciela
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
/* CREATE TABLE szkoly_przedmioty ( -- id_szkoly, id_przedmiotu
	id_szkoly INT,
	id_przedmiotu INT,
	PRIMARY KEY (id_szkoly, id_przedmiotu),
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id)
); */
/* CREATE TABLE szkoly_uczniowie ( -- id_szkoly, id_ucznia
	id_szkoly INT,
	id_ucznia INT,
	PRIMARY KEY (id_szkoly, id_ucznia),
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id)
); */
/* CREATE TABLE klasy ( -- id_szkoly, id_profilu_klasy, id_wychowawcy
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(20) NOT NULL,
	ilosc_uczniow INT DEFAULT 0,
	id_szkoly INT,
	id_profilu_klasy INT,
	id_wychowawcy INT,
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_profilu_klasy) REFERENCES profile_klas(id),
	FOREIGN KEY (id_wychowawcy) REFERENCES nauczyciele(id)
); */
/* CREATE TABLE sale ( -- id_szkoly, id_typu_sali, id_opiekuna
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(50) NOT NULL,
	ilosc_miejsc INT,
	id_szkoly INT,
	id_typu_sali INT,
	id_opiekuna INT,
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_typu_sali) REFERENCES typy_sal(id),
	FOREIGN KEY (id_opiekuna) REFERENCES nauczyciele(id)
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
