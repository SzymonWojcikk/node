import app		from '../app.js';
import dbSale	from './dbSale.js';
import dbTypySal	from '../typySal/dbTypySal.js';
import dbNauczyciele from '../nauczyciele/dbNauczyciele.js';
import dbTypyTablic	from '../typyTablic/dbTypyTablic.js';

const routerSala = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /sale/list');
		app.pageBegin(res).then(() => {
			dbSale.getAll(req.session.selectedSchoolId).then(sale => {
				res.write('<h2>Lista sal:</h2>\n');
				if (sale.length) {
					sale.forEach(sala => {
						res.write(`<p><a href="/sale/details/${sala.id}">${sala.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak sal</p>\n');
				}
				res.write('<a class="btn" href="/sale/add">Dodaj salę</a><br />\n');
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
		console.log('\nGET /sale/details/:id');
		app.pageBegin(res).then(() => {
			dbSale.getById(req.params.id).then(sala => {
				// console.log('sala:', sala);
				sala = sala[0];
				res.write(`<h2>Szczegóły sali: ${sala.nazwa}</h2>
					<p><span>id:</span><span>${sala.id}</span></p>
					<p><span>nazwa:</span><span>${sala.nazwa}</span></p>
					<p><span>ilość miejsc:</span><span>${sala.ilosc_miejsc}</span></p>
					<p><span>typ sali:</span><span>${sala.typ_sali}</span></p>
					<p><span>opiekun:</span><span>${sala.imie} ${sala.nazwisko}</span></p>
					Typy tablic:
					<ul>
						${sala.typy_tablic.map(typ => `<li>${typ.nazwa}</li>`).join('')}
					</ul>
					<p>
						${app.btnUsun(`/sale/delete/${sala.id}`)}
						<a class="btn" href="/sale/update/${sala.id}">Edytuj</a>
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
		console.log('\nGET /sale/add');
		app.pageBegin(res).then(() => {
			Promise.all([
				dbTypyTablic.getSelect(0, 'id="id_typu_tablicy" name="id_typu_tablicy" multiple'),
				dbTypySal.getSelect(0, 'name="id_typu_sali" id="id_typu_sali"'),
				dbNauczyciele.getSelect(req.session.selectedSchoolId, 0, 'name="id_opiekuna" id="id_opiekuna"'),
			]).then(([typy_tablic, typy_sal, nauczyciele]) => {
				res.write(`<h2>Dodaj salę</h2>
				<form method="post" action="/sale/add">
					<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" /><br/>
					<label for="ilosc_miejsc">ilość miejsc</label><input type="number" name="ilosc_miejsc" id="ilosc_miejsc" /><br/>
					<label for="id_typu_tablicy">typy tablic</label>
					${typy_tablic}<br/>
					<label for="id_typu_sali">typ sali</label>
					${typy_sal}<br/>
					<label for="id_opiekuna">opiekun</label>
					${nauczyciele}<br/>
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
	.post('/add', (req, res) => {
		console.log('\nPOST /sale/add');
		var dane = {
			'nazwa': req.body.nazwa,
			'ilosc_miejsc': req.body.ilosc_miejsc,
			'id_szkoly': req.session.selectedSchoolId,
			'id_typu_sali': req.body.id_typu_sali,
			'id_opiekuna': req.body.id_opiekuna,
			'id_typu_tablicy': req.body.id_typu_tablicy,
		};
		// console.log('dane:', dane); return;
		dbSale.add(dane)
			.then(result => {
				// console.log('\tDodano result:', result);
				app.addSuccess(res, 'Sala została dodana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/sale/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /sale/update/:id');
		app.pageBegin(res).then(() => {
			dbSale.getById(req.params.id).then(sala => {
				sala = sala[0];
				Promise.all([
					dbTypySal.getSelect(sala.id_typu_sali, 'name="id_typu_sali" id="id_typu_sali"'),
					dbNauczyciele.getSelect(req.session.selectedSchoolId, sala.id_opiekuna, 'name="id_opiekuna" id="id_opiekuna"'),
					dbTypyTablic.getSelect(sala.typy_tablic, 'id="id_typu_tablicy" name="id_typu_tablicy" multiple'),
				]).then(([typy_sal, nauczyciele, typy_tablic]) => {
					res.write(`<h2>Edytuj salę</h2>
					<form method="post" action="/sale/update">
						<input type="hidden" name="id" value="${req.params.id || ''}" />
						<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" value="${sala.nazwa}" /><br/>
						<label for="ilosc_miejsc">ilość miejsc</label><input type="number" name="ilosc_miejsc" id="ilosc_miejsc" value="${sala.ilosc_miejsc}" /><br/>
						<label for="id_typu_sali">typ sali</label>
						${typy_sal}<br/>
						<label for="id_opiekuna">opiekun</label>
						${nauczyciele}<br/>
						<label for="id_opiekuna">typy tablic</label>
						${typy_tablic}<br/>				
						${app.btnAnuluj} ${app.btnZapisz}<br/>
					</form>\n`);
				})
				.catch(err => {
					app.addError(res, err);
				})
				.finally(() => {
					app.pageEnd(res);
				});
			})
			.catch(err => {
				app.addError(res, err);
				app.pageEnd(res);
			})
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/update', (req, res) => {
		console.log('\nPOST /sale/update');
		var dane = {
			'nazwa': req.body.nazwa,
			'ilosc_miejsc': req.body.ilosc_miejsc,
			// 'id_szkoly': req.session.selectedSchoolId,
			'id_typu_sali': req.body.id_typu_sali,
			'id_opiekuna': req.body.id_opiekuna,
			'id_typu_tablicy': req.body.id_typu_tablicy,
		};
		dbSale.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Sala została zaktualizowana!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/sale/details/' + req.body.id);
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /sale/delete/:id');
		dbSale.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Sala została usunięta!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/sale/list');
			});
	});

app.app.use('/sale', routerSala);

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
/* CREATE TABLE typy_sal (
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
/* CREATE TABLE sale_tablice ( -- id_sali, id_typu_tablicy
	id_sali INT,
	id_typu_tablicy INT,
	PRIMARY KEY (id_sali, id_typu_tablicy),
	FOREIGN KEY (id_sali) REFERENCES sale(id),	
	FOREIGN KEY (id_typu_tablicy) REFERENCES typy_tablic(id)
); */
/* CREATE TABLE typy_tablic (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(30) UNIQUE NOT NULL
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
