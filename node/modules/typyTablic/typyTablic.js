import app from '../app.js';
import dbTypyTablic from './dbTypyTablic.js';

const routerTypyTablic = app.getRouter()
	.get('/list', (req, res) => {
		console.log('\nGET /typy-tablic/list');
		app.pageBegin(res).then(() => {
			dbTypyTablic.getAll().then(typyTablic => {
				res.write('<h2>Lista typów tablic:</h2>\n');
				if (typyTablic.length) {
					typyTablic.forEach(typ => {
						res.write(`<p><a href="/typy-tablic/details/${typ.id}">${typ.nazwa}</a></p>\n`);
					});
				} else {
					res.write('<p>brak typów tablic</p>\n');
				}
				res.write('<a class="btn" href="/typy-tablic/add">Dodaj typ tablicy</a><br />\n');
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
		console.log('\nGET /typy-tablic/details/:id');
		app.pageBegin(res).then(() => {
			dbTypyTablic.getById(req.params.id).then(typ => {
				typ = typ[0];
				res.write(`<h2>Szczegóły typu tablicy: ${typ.nazwa}</h2>
					<p><span>id:</span><span>${typ.id}</span></p>
					<p><span>nazwa:</span><span>${typ.nazwa}</span></p>
					<p>
						${app.btnUsun(`/typy-tablic/delete/${typ.id}`)}
						<a class="btn" href="/typy-tablic/update/${typ.id}">Edytuj</a>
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
		console.log('\nGET /typy-tablic/add');
		app.pageBegin(res).then(() => {
			res.write(`<h2>Dodaj typ tablicy</h2>
			<form method="post" action="/typy-tablic/add">
				<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" /><br/>
				${app.btnAnuluj} ${app.btnDodaj}<br/>
			</form>\n`);
			app.pageEnd(res);
		}).catch(err => {
			app.addError(res, err);
			app.pageEnd(res);
		});
	})
	.post('/add', (req, res) => {
		console.log('\nPOST /typy-tablic/add');
		var dane = {
			'nazwa': req.body.nazwa,
		};
		dbTypyTablic.add(dane)
			.then(result => {
				app.addSuccess(res, 'Typ tablicy został dodany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/typy-tablic/list');
			});
	})
	.get('/update/:id', (req, res) => {
		console.log('\nGET /typy-tablic/update/:id');
		app.pageBegin(res).then(() => {
			dbTypyTablic.getById(req.params.id).then(typ => {
				typ = typ[0];
				res.write(`<h2>Edytuj typ tablicy</h2>
				<form method="post" action="/typy-tablic/update">
					<input type="hidden" name="id" value="${req.params.id || ''}" />
					<label for="nazwa">nazwa</label><input type="text" name="nazwa" id="nazwa" value="${typ.nazwa}" /><br/>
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
		console.log('\nPOST /typy-tablic/update');
		var dane = {
			'nazwa': req.body.nazwa,
		};
		dbTypyTablic.update(req.body.id, dane)
			.then(result => {
				app.addSuccess(res, 'Typ tablicy został zaktualizowany!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/typy-tablic/details/' + req.body.id);
			});
	})
	.get('/delete/:id', (req, res) => {
		console.log('\nGET /typy-tablic/delete/:id');
		dbTypyTablic.delete(req.params.id)
			.then(result => {
				app.addSuccess(res, 'Typ tablicy został usunięty!', true);
			})
			.catch(err => {
				app.addError(res, err, true);
			})
			.finally(() => {
				res.redirect('/typy-tablic/list');
			});
	});

app.app.use('/typy-tablic', routerTypyTablic);

/* CREATE TABLE typy_tablic (
	id INT AUTO_INCREMENT PRIMARY KEY,
	nazwa VARCHAR(30) UNIQUE NOT NULL
); */
