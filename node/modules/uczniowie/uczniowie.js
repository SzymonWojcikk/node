import app from '../app.js';
import dbUczniowie from './dbUczniowie.js';
import dbKlasy from '../klasy/dbKlasy.js';

const routerUczniowie = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /uczniowie/list');
		req.session.selectedSchoolId = null;
		req.session.selectedSchoolName = 'Wybierz szkołę';
		app.pageBegin(res).then(() => {
			dbUczniowie.getAll().then(uczniowie => {
				if (req.query.dodajUcznia) {
					res.write('<h2>' + req.query.dodajUcznia + '</h2>\n');
				}
				res.write('<h2>Lista uczniów:</h2>\n');
				if (uczniowie.length) {
					uczniowie.forEach(uczen => {
						res.write(`<p><a href="/uczniowie/details/${uczen.id}">${uczen.imie} ${uczen.nazwisko}</a></p>\n`);
					});
				} else {
					res.write('<p>brak uczniów</p>\n');
				}
				res.write('<p><a class="btn" href="/uczniowie/add">Dodaj ucznia</a></p>\n');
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
		console.log('\nGET /uczniowie/details/:id');
		app.pageBegin(res).then(() => {
			dbUczniowie.getById(req.params.id).then(uczniowie => {
				uczniowie = uczniowie[0];
				res.write(`<h2>Szczegóły ucznia</h2>
				<p><span>id:</span><span>${uczniowie.id}</span></p>
				<p><span>imię:</span><span>${uczniowie.imie}</span></p>
				<p><span>nazwisko:</span><span>${uczniowie.nazwisko}</span></p>
				<p><span>telefon:</span><span>${uczniowie.telefon}</span></p>
				<p><span>email:</span><span>${uczniowie.email}</span></p>
				<p>
					${app.btnUsun(`/uczniowie/delete/${uczniowie.id}`)}
					<a class="btn" href="/uczniowie/update/${uczniowie.id}">Edytuj</a>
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
		console.log('\nGET /uczniowie/add');
		app.pageBegin(res).then(() => {
			res.write(`<h2>Dodaj ucznia</h2>
			<form method="post" action="/uczniowie/add">
				<label for='imie'>imię</label><input type='text' name='imie' id='imie' /><br/>
					<label for='nazwisko'>nazwisko</label><input type='text' name='nazwisko' id='nazwisko' /><br/>
					<label for='telefon'>telefon</label><input type='text' name='telefon' id='telefon' /><br/>
					<label for='email'>email</label><input type='text' name='email' id='email' /><br/>
					${app.btnAnuluj} ${app.btnDodaj}<br/>
				</form>\n`);
			})
			.catch(err => {
				app.addError(res, err);
			})
			.finally(() => {
				app.pageEnd(res);
			});
	})
	.post('/add', (req, res) => {
		console.log('\nPOST /uczniowie/add');
		var dane = {
			'imie': req.body.imie,
			'nazwisko': req.body.nazwisko,
			'telefon': req.body.telefon,
			'email': req.body.email,
		};
		dbUczniowie.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Uczeń został dodany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/uczniowie/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /uczniowie/update/:id');
		app.pageBegin(res).then(() => {
			dbUczniowie.getById(req.params.id).then(uczen => {
				uczen = uczen[0];
				res.write(`<h2>Edytuj ucznia</h2>
				<form method="post" action="/uczniowie/update">\n
					<input type="hidden" name="id" value="${req.params.id || ''}" />
					<label for='imie'>imię</label><input type='text' name='imie' id='imie' value='${uczen.imie}' /><br/>\n
					<label for='nazwisko'>nazwisko</label><input type='text' name='nazwisko' id='nazwisko' value='${uczen.nazwisko}' /><br/>\n
					<label for='telefon'>telefon</label><input type='text' name='telefon' id='telefon' value='${uczen.telefon}' /><br/>\n
					<label for='email'>email</label><input type='text' name='email' id='email' value='${uczen.email}' /><br/>\n
					${app.btnAnuluj} ${app.btnZapisz}<br/>\n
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
		console.log('\nPOST /uczniowie/update');
		var dane = {
			'imie': req.body.imie,
			'nazwisko': req.body.nazwisko,
			'telefon': req.body.telefon,
			'email': req.body.email,
		};
		dbUczniowie.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Uczeń został zaktualizowany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/uczniowie/list');
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /uczniowie/delete/:id');
		dbUczniowie.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Uczeń został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/uczniowie/list');
			});
	})
	.get('/szkola/list', (req, res) => {
		console.log('\nGET /uczniowie/szkola/list');
		if (!req.session.selectedSchoolId) {
			return res.redirect('/uczniowie/list');
		}
		app.pageBegin(res).then(() => {
			dbUczniowie.getAll(req.session.selectedSchoolId).then(uczniowie => {
				if (req.query.dodajUcznia) {
					res.write('<h2>' + req.query.dodajUcznia + '</h2>\n');
				}
				res.write('<h2>Lista uczniów:</h2>\n');
				if (uczniowie.length) {
					uczniowie.forEach(uczen => {
						res.write(`<p>
							${uczen.imie} ${uczen.nazwisko} &nbsp; &nbsp;
							<i class="fas fa-trash" style="cursor: pointer;" onclick="if(confirm('Czy na pewno usunąć ucznia ze szkoły?')) { window.location='/uczniowie/szkola/delete/${uczen.id}'; }"> </i>
						</p>\n`);
					});
				} else {
					res.write('<p>brak uczniów</p>\n');
				}
				res.write('<p><input type="button" value="Dodaj ucznia" onclick="window.location=\'/uczniowie/szkola/add\'" /></p>\n');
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
		console.log('\nGET /uczniowie/szkola/add');
		app.pageBegin(res).then(() => {
			dbUczniowie.getSelect(0, 'name="id_ucznia" id="id_ucznia"').then(uczniowie => {
				res.write(`<h2>Dodaj ucznia</h2>
				<form method="post" action="/uczniowie/szkola/add">
					${uczniowie}<br/>
					${app.btnAnuluj} ${app.btnDodaj}<br/>
				</form>\n`);
				app.pageEnd(res);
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
		console.log('\nPOST /uczniowie/szkola/add');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_ucznia': req.body.id_ucznia,
		};
		dbUczniowie.addToSzkola(dane)
			.then(result => {
				app.addSuccess(res, 'Uczeń został dodany do szkoły!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/uczniowie/szkola/list');
			});
	})
	.get('/szkola/delete/:id_ucznia', (req, res) => {
		console.log('\nGET /uczniowie/szkola/delete/:id_ucznia');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_ucznia': req.params.id_ucznia,
		};
		dbUczniowie.deleteFromSzkola(dane)
			.then(result => {
				app.addSuccess(res, 'Uczeń został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/uczniowie/szkola/list');
			});
	});

app.app.use('/uczniowie', routerUczniowie);

/* CREATE TABLE uczniowie (
	id INT AUTO_INCREMENT PRIMARY KEY,
	imie VARCHAR(50) NOT NULL,
	nazwisko VARCHAR(50) NOT NULL,
	telefon VARCHAR(20),
	email VARCHAR(100)
); */
/* CREATE TABLE szkoly_uczniowie ( -- id_szkoly, id_ucznia
	id_szkoly INT,
	id_ucznia INT,
	PRIMARY KEY (id_szkoly, id_ucznia),
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id)
); */
/* CREATE TABLE klasy_uczniowie ( -- id_klasy, id_ucznia
	id_klasy INT,
	id_ucznia INT,
	PRIMARY KEY (id_klasy, id_ucznia),
	FOREIGN KEY (id_klasy) REFERENCES klasy(id),	
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id)
); */
/* CREATE TABLE oceny ( -- id_ucznia, id_przedmiotu, id_ucznia
	id INT AUTO_INCREMENT PRIMARY KEY,
	wartosc DECIMAL(3,1),
	opis TEXT,
	data DATE,
	id_ucznia INT,
	id_przedmiotu INT,
	id_ucznia INT,
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id),
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id)
); */
