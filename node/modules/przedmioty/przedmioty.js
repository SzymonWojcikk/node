import app from '../app.js';
import dbPrzedmioty from './dbPrzedmioty.js';

const routerPrzedmiot = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /przedmioty/list');
		req.session.selectedSchoolId = null;
		req.session.selectedSchoolName = 'Wybierz szkołę';
		app.pageBegin(res).then(() => {
			dbPrzedmioty.getAll().then(przedmioty => {
				if (req.query.dodajPrzedmiot) {
					res.write('<h2>' + req.query.dodajPrzedmiot + '</h2>\n');
				}
				res.write('<h2>Lista przedmiotów:</h2>\n');
				if (przedmioty.length) {
					przedmioty.forEach(przedmiot => {
						res.write(`<p><a href="/przedmioty/details/${przedmiot.id}">${przedmiot.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak przedmiotów</p>\n');
				}
				res.write('<p><a class="btn" href="/przedmioty/add">Dodaj przedmiot</a></p>\n');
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
	.get('/list/:id', (req, res) => {
		console.log('\nGET /przedmioty/list/:id');
		app.pageBegin(res).then(() => {
			dbPrzedmioty.getAll().then(przedmioty => {
				res.write('<h2>Lista przedmiotów:</h2>\n');
				if (przedmioty.length) {
					przedmioty.forEach(przedmiot => {
						res.write(`<p><a class="btn" href="/przedmioty/details/${przedmiot.id}">${przedmiot.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak przedmiotów</p>\n');
				}
				res.write('<p><a class="btn" href="/przedmioty/add">Dodaj przedmiot</a></p>\n');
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
		console.log('\nGET /przedmioty/details/:id');
		app.pageBegin(res).then(() => {
			dbPrzedmioty.getById(req.params.id).then(przedmiot => {
				przedmiot = przedmiot[0];
				// console.log('getById przedmiot:', przedmiot);
				res.write(`<h2>Szczegóły przedmiotu: ${przedmiot.nazwa}</h2>
					<p><span>id:</span><span>${przedmiot.id}</span></p>
					<p><span>nazwa:</span><span>${przedmiot.nazwa}</span></p>
					<p>
						${app.btnUsun(`/przedmioty/delete/${przedmiot.id}`)}
						<a class="btn" href="/przedmioty/update/${przedmiot.id}">Edytuj</a>
					</p>\n`);
			})
			.catch(err => {
				// console.log('Error in /przedmioty/details/:id:', err);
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
		console.log('\nGET /przedmioty/add');
		app.pageBegin(res).then(() => {
			res.write(`<h2>Dodaj przedmiot</h2>
			<form method="post" action="/przedmioty/add">
				<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" /><br/>
				${app.btnAnuluj} ${app.btnDodaj}<br/>
			</form>\n`);
			app.pageEnd(res);
		})
	})
	.post('/add', (req, res) => {
		console.log('\nPOST /przedmioty/add');
		var dane = {
			'nazwa': req.body.nazwa
		};
		dbPrzedmioty.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Przedmiot został dodany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/przedmioty/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /przedmioty/update/:id');
		app.pageBegin(res).then(() => {
			dbPrzedmioty.getById(req.params.id).then(przedmiot => {
				przedmiot = przedmiot[0];
				res.write(`<h2>Edytuj przedmiot</h2>
				<form method="post" action="/przedmioty/update">\n
					<input type="hidden" name="id" value="${req.params.id || ''}" />
					<label for='nazwa'>nazwa</label><input type='text' name='nazwa' id='nazwa' value='${przedmiot.nazwa}' /><br/>\n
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
		console.log('\nPOST /przedmioty/update');
		var dane = {
			'nazwa': req.body.nazwa
		};
		dbPrzedmioty.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Przedmiot został zaktualizowany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/przedmioty/list');
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /przedmioty/delete/:id');
		dbPrzedmioty.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Przedmiot został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/przedmioty/list');
			});
	})
	.get('/szkola/list', (req, res) => {
		console.log('\nGET /przedmioty/szkola/list');
		if (!req.session.selectedSchoolId) {
			return res.redirect('/przedmioty/list');
		}
		app.pageBegin(res).then(() => {
			dbPrzedmioty.getAll(req.session.selectedSchoolId).then(przedmioty => {
				if (req.query.dodajPrzedmiot) {
					res.write('<h2>' + req.query.dodajPrzedmiot + '</h2>\n');
				}
				res.write('<h2>Lista przedmiotów:</h2>\n');
				if (przedmioty.length) {
					przedmioty.forEach(przedmiot => {
						res.write(`<p>
							${przedmiot.nazwa} &nbsp; &nbsp;
							<i class="fas fa-trash" style="cursor: pointer;" onclick="if(confirm('Czy na pewno usunąć przedmiot ze szkoły?')) { window.location='/przedmioty/szkola/delete/${przedmiot.id}'; }"> </i>
						</p>\n`);
					});
				} else {
					res.write('<p>brak przedmiotów</p>\n');
				}
				res.write('<p><input type="button" value="Dodaj przedmiot" onclick="window.location=\'/przedmioty/szkola/add\'" /></p>\n');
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
		console.log('\nGET /przedmioty/szkola/add');
		app.pageBegin(res).then(() => {
			dbPrzedmioty.getSelect().then(przedmioty => {
				res.write(`<h2>Dodaj przedmiot</h2>
				<form method="post" action="/przedmioty/szkola/add">
					${przedmioty}<br/>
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
		console.log('\nPOST /przedmioty/szkola/add');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_przedmiotu': req.body.id_przedmiotu,
		};
		dbPrzedmioty.addToSzkola(dane)
			.then(result => {
				app.addSuccess(res, 'Przedmiot został dodany do szkoły!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/przedmioty/szkola/list');
			});
	})
	.get('/szkola/delete/:id_przedmiotu', (req, res) => {
		console.log('\nGET /przedmioty/szkola/delete/:id_przedmiotu');
		var dane = {
			'id_szkoly': req.session.selectedSchoolId,
			'id_przedmiotu': req.params.id_przedmiotu,
		};
		dbPrzedmioty.deleteFromSzkola(dane)
			.then(result => {
				app.addSuccess(res, 'Przedmiot został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/przedmioty/szkola/list');
			});
	});

app.app.use('/przedmioty', routerPrzedmiot);

/* CREATE TABLE przedmioty (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(50) NOT NULL
); */
/* CREATE TABLE szkoly_przedmioty ( -- id_szkoly, id_przedmiotu
	id_szkoly INT,
	id_przedmiotu INT,
	PRIMARY KEY (id_szkoly, id_przedmiotu),
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id)
); */
/* CREATE TABLE lekcje ( -- id_szkoly, id_klasy, id_przedmiotu, id_sali, id_Przedmiot
	id INT AUTO_INCREMENT PRIMARY KEY,
	godzina_lekcyjna INT,
	data DATETIME,
	id_szkoly INT,
	id_klasy INT,
	id_przedmiotu INT,
	id_sali INT,
	id_Przedmiot INT,
	FOREIGN KEY (id_szkoly) REFERENCES szkoly(id),
	FOREIGN KEY (id_klasy) REFERENCES klasy(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id),
	FOREIGN KEY (id_sali) REFERENCES sale(id),
	FOREIGN KEY (id_Przedmiot) REFERENCES przedmioty(id)
); */
/* CREATE TABLE oceny ( -- id_ucznia, id_przedmiotu, id_Przedmiot
	id INT AUTO_INCREMENT PRIMARY KEY,
	wartosc DECIMAL(3,1),
	opis TEXT,
	data DATE,
	id_ucznia INT,
	id_przedmiotu INT,
	id_Przedmiot INT,
	FOREIGN KEY (id_ucznia) REFERENCES uczniowie(id),
	FOREIGN KEY (id_przedmiotu) REFERENCES przedmioty(id),
	FOREIGN KEY (id_Przedmiot) REFERENCES przedmioty(id)
); */
