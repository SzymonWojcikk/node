import app from '../app.js';
import dbLekcje from './dbLekcje.js';
import dbPrzedmioty from '../przedmioty/dbPrzedmioty.js';
import dbNauczyciele from '../nauczyciele/dbNauczyciele.js';
import dbKlasy from '../klasy/dbKlasy.js';
import dbSale from '../sale/dbSale.js';

const routerLekcja = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /lekcje/list ', req.session.selectedSchoolId);
		app.pageBegin(res).then(() => {
			dbLekcje.getAll(req.session.selectedSchoolId).then(lekcje => {
				res.write('<h2>Lista lekcji:</h2>\n');
				// console.log('lekcje(' + lekcje.length + '):', lekcje);
				if (lekcje.length) {
					// console.log('lekcje.length:', lekcje.length);
					lekcje.forEach(lekcja => {
						// console.log('lekcja:', lekcja);
						res.write(`<p><a href="/lekcje/details/${lekcja.id}">${lekcja.dzien_tygodnia} ${lekcja.godzina_lekcyjna} - ${lekcja.nazwa_klasy} ${lekcja.nazwa_przedmiotu}</a></p>\n`);
					});
				} else {
					res.write('<p>brak lekcji</p>\n');
				}
				res.write('<a class="btn" href="/lekcje/add">Dodaj lekcję</a><br />\n');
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
		console.log('\nGET /lekcje/details/:id');
		app.pageBegin(res).then(() => {
			dbLekcje.getById(req.params.id).then(lekcja => {
				lekcja = lekcja[0];
				console.log('lekcja:', lekcja);
				res.write(`<h2>Szczegóły lekcji</h2>
				<p><span>id:</span><span>${lekcja.id}</span></p>
				<p><span>Klasa:</span><span>${lekcja.nazwa_klasy}</span></p>
				<p><span>Przedmiot:</span><span>${lekcja.nazwa_przedmiotu}</span></p>
				<p><span>Nauczyciel:</span><span>${lekcja.imie} ${lekcja.nazwisko}</span></p>
				<p><span>Sala:</span><span>${lekcja.nazwa_sali}</span></p>
				<p><span>Dzień:</span><span>${lekcja.dzien_tygodnia}</span></p>
				<p><span>Godzina lekcyjna:</span><span>${lekcja.godzina_lekcyjna}</span></p>
				<p>
					${app.btnUsun(`/lekcje/delete/${lekcja.id}`)}
					<a class="btn" href="/lekcje/update/${lekcja.id}">Edytuj</a>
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
		console.log('\nGET /lekcje/add');
		app.pageBegin(res).then(() => {
			Promise.all([
				dbKlasy.getSelect(req.session.selectedSchoolId),
				dbPrzedmioty.getSelect(req.session.selectedSchoolId),
				dbNauczyciele.getSelect(req.session.selectedSchoolId),
				dbSale.getSelect(req.session.selectedSchoolId),
			]).then(([klasy, przedmioty, nauczyciele, sale]) => {
				// console.log('getSelect');
				res.write(`<h2>Dodaj lekcję</h2>
				<form method='post' action="/lekcje/add">
					<label for='id_klasy'>klasa</label>
					${klasy}<br/>
					<label for='id_przedmiotu'>przedmiot</label>
					${przedmioty}<br/>
					<label for='id_nauczyciela'>nauczyciel</label>
					${nauczyciele}<br/>
					<label for='id_sali'>sala</label>
					${sale}<br/>
					<label for='dzien_tygodnia'>dzień tygodnia</label>
					${dbLekcje.getDniTygodnia()}<br/>
					<label for='godzina_lekcyjna'>godzina lekcyjna</label>
					${dbLekcje.getGodzinyLekcyjne()}<br/>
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
		console.log('\nPOST /lekcje/add');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_klasy': req.body.id_klasy,
			'id_przedmiotu': req.body.id_przedmiotu,
			'id_nauczyciela': req.body.id_nauczyciela,
			'id_sali': req.body.id_sali,
			'dzien_tygodnia': req.body.dzien_tygodnia,
			'godzina_lekcyjna': req.body.godzina_lekcyjna
		};
		dbLekcje.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Lekcja została dodana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/lekcje/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log(`GET /lekcje/update/:${req.params.id}`);
		app.pageBegin(res).then(() => {
			dbLekcje.getById(req.params.id).then((lekcja) => {
				lekcja = lekcja[0];
				// console.log('lekcja:', lekcja);
				Promise.all([
					dbKlasy.getSelect(req.session.selectedSchoolId, lekcja.id_klasy),
					dbPrzedmioty.getSelect(req.session.selectedSchoolId, lekcja.id_przedmiotu),
					dbNauczyciele.getSelect(req.session.selectedSchoolId, lekcja.id_nauczyciela),
					dbSale.getSelect(req.session.selectedSchoolId, lekcja.id_sali),
				]).then(([klasy, przedmioty, nauczyciele, sale]) => {
					// console.log('klasy:', klasy, '\n\nprzedmioty', przedmioty, '\n\nnauczyciele', nauczyciele, '\n\nsale', sale);
					res.write(`<h2>Dodaj lekcję</h2>
					<form method='post' action="/lekcje/update">
						<input type='hidden' name='id' value='${lekcja.id}' />
						<label for='id_klasy'>klasa</label>
						${klasy}<br/>
						<label for='id_przedmiotu'>przedmiot</label>
						${przedmioty}<br/>
						<label for='id_nauczyciela'>nauczyciel</label>
						${nauczyciele}<br/>
						<label for='id_sali'>sala</label>
						${sale}<br/>
						<label for='dzien_tygodnia'>dzień tygodnia</label>
						${dbLekcje.getDniTygodnia(lekcja.dzien_tygodnia)}<br/>
						<label for='godzina_lekcyjna'>godzina lekcyjna</label>
						${dbLekcje.getGodzinyLekcyjne(lekcja.godzina_lekcyjna)}<br/>
						${app.btnAnuluj} ${app.btnZapisz}<br/>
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
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/update', (req, res) => {
		console.log('\nPOST /lekcje/update');
		var dane = {
			'id_klasy': req.body.id_klasy,
			'id_przedmiotu': req.body.id_przedmiotu,
			'id_nauczyciela': req.body.id_nauczyciela,
			'id_sali': req.body.id_sali,
			'dzien_tygodnia': req.body.dzien_tygodnia,
			'godzina_lekcyjna': req.body.godzina_lekcyjna,
		};
		dbLekcje.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Lekcja została zaktualizowana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/lekcje/list');
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /lekcje/delete/:id');
		dbLekcje.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Lekcja została usunięta!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/lekcje/list');
			});
	});

app.app.use('/lekcje', routerLekcja);

/* CREATE TABLE lekcje ( -- id_szkoly, id_klasy, id_przedmiotu, id_sali, id_nauczyciela
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(100),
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
/* CREATE TABLE przedmioty (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(50) NOT NULL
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
/* CREATE TABLE nauczyciele (
	id INT AUTO_INCREMENT PRIMARY KEY,
	imie VARCHAR(50) NOT NULL,
	nazwisko VARCHAR(50) NOT NULL,
	telefon VARCHAR(20),
	email VARCHAR(100)
); */
