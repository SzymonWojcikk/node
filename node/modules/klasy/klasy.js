import app from '../app.js';
import dbKlasy from './dbKlasy.js';
import dbSzkoly from '../szkoly/dbSzkoly.js';
import dbNauczyciele from '../nauczyciele/dbNauczyciele.js';
import dbProfileKlas from '../profileKlas/dbProfileKlas.js';

const routerKlasa = app.getRouter()
	.get('/list', (req, res) => {
		console.log('GET /klasy/list');
		app.pageBegin(res).then(() => {
			dbKlasy.getAll(req.session.selectedSchoolId).then((klasy) => {
				if (req.query.dodajKlase) {
					res.write('<h2>' + req.query.dodajKlase + '</h2>\n');
				}
				res.write('<h2>Lista klas:</h2>\n');
				if (klasy.length) {
					klasy.forEach(klasa => {
						res.write(`<p><a href="/klasy/details/${klasa.id}">${klasa.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak klas</p>\n');
				}
				res.write('<p><a class="btn" href="/klasy/add">Dodaj klasę</a></p>\n');
			})
			.catch(err => {
				app.addError(res, 'Błąd pobierania klas');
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
		console.log('GET /klasy/details/:id');
		app.pageBegin(res).then(() => {
			dbKlasy.getById(req.params.id).then(klasa => {
				klasa = klasa[0];
				res.write(`<h2>Szczegóły klasy: ${klasa.nazwa}</h2>
					<p><span>id:</span> <span>${klasa.id}</span></p>
					<p><span>nazwa:</span> <span>${klasa.nazwa}</span></p>
					<p><span>profil klasy:</span> <span>${klasa.nazwa_profilu_klasy}</span></p>
					<p><span>Wychowawca:</span> <span>${klasa.imie} ${klasa.nazwisko}</span></p>
					<p>
					${app.btnUsun(`/klasy/delete/${klasa.id}`)}
					<a class="btn" href="/klasy/update/${klasa.id}" class="btn">Edytuj</a>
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
	.get('/add/', (req, res) => {
		console.log('GET /klasy/add/:idSzkoly');
		app.pageBegin(res).then(() => {
			Promise.all([
				dbProfileKlas.getSelect(),
				dbNauczyciele.getSelect(req.session.selectedSchoolId, null, 'name="id_wychowawcy" id="id_wychowawcy"'),
			]).then(([profile_klas, nauczyciele]) => {
				res.write(`<h2>Dodaj klasę</h2>
				<form method="post" action="/klasy/add">
					<label for="nazwa">nazwa</label>
					<input type="text" name="nazwa" id="nazwa" /><br/>
					<label for="id_profilu_klasy">Profil klasy</label>
					${profile_klas}<br/>
					<label for="id_wychowawcy">wychowawca</label>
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
	.post('/add', (req, res) => {
		console.log('POST /klasy/add');
		var dane = {
			'nazwa': req.body.nazwa,
			'id_szkoly': req.session.selectedSchoolId,
			'id_wychowawcy': req.body.id_wychowawcy,
			'id_profilu_klasy': req.body.id_profilu_klasy
		};
		dbKlasy.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Klasa została dodana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/klasy/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('GET /klasy/update/:id');
		app.pageBegin(res).then(() => {
			dbKlasy.getById(req.params.id).then(klasa => {
				// console.log('klasa', klasa);
				klasa = klasa[0];
				Promise.all([
					dbProfileKlas.getSelect(klasa.id_profilu_klasy),
					dbNauczyciele.getSelect(req.session.selectedSchoolId, klasa.id_wychowawcy, 'name="id_wychowawcy" id="id_wychowawcy"'),
					// dbSzkoly.getSelect(klasa.id_szkoly, 'name="id_szkoly" id="id_szkoly"'),
				]).then(([profile_klas, nauczyciele]) => {
					// console.log('promises', profile_klas, nauczyciele);	//	szkoly
					res.write(`<h2>Edytuj klasę</h2>
					<form method="post" action="/klasy/update">
						<input type="hidden" name="id" value="${req.params.id || ''}" />
						<label for="nazwa">nazwa</label>
						<input type="text" name="nazwa" id="nazwa" value="${klasa.nazwa}" /><br/>
						<label for="id_profilu_klasy">Profil klasy</label>
						${profile_klas}<br/>
						<label for="id_wychowawcy">wychowawca</label>
						${nauczyciele}<br/>
						${app.btnAnuluj} ${app.btnZapisz}<br/>
					</form>\n`);
					// <label for="id_szkoly">szkoła</label>
					// ${szkoly}<br/>
				}).catch(err => {
					app.addError(res, err);
				}).finally(() => {
					app.pageEnd(res);
				});
			})
			.catch(err => {
				app.addError(res, err);
				app.pageEnd(res);
			});
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/update', (req, res) => {
		console.log('POST /klasy/update');
		var dane = {
			'nazwa': req.body.nazwa,
			// 'id_szkoly': req.body.id_szkoly,
			'id_profilu_klasy': req.body.id_profilu_klasy,
			'id_wychowawcy': req.body.id_wychowawcy
		};
		dbKlasy.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Klasa została zaktualizowana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/klasy/list');
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('GET /klasy/delete/:id');
		dbKlasy.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Klasa została usunięta!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/klasy/list');
			});
	});

app.app.use('/klasy', routerKlasa);

/* CREATE TABLE klasy ( -- id_szkoly, id_profilu_klasy, id_wychowawcy
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(20) NOT NULL,
	id_szkoly INT,
	id_profilu_klasy INT,
	id_wychowawcy INT,
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_profilu_klasy) REFERENCES profile_klas(id),
	FOREIGN KEY (id_wychowawcy) REFERENCES nauczyciele(id)
); */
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
/* CREATE TABLE profile_klas (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(30) UNIQUE NOT NULL
); */
/* CREATE TABLE nauczyciele (
	id INT AUTO_INCREMENT PRIMARY KEY,
	imie VARCHAR(50) NOT NULL,
	nazwisko VARCHAR(50) NOT NULL,
	telefon VARCHAR(20),
	email VARCHAR(100)
); */
