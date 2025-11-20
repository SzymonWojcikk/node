import app from '../app.js';
import dbKlasy from './dbKlasy.js';

const routerKlasa = app.getRouter()
	.get('/szkola/:id', (req, res) => {
		console.log('\nGET /api/klasy/szkola/:id');
		dbKlasy.getAll(req.params.id)
			.then(klasy => {
				res.json(klasy);
			})
			.catch(err => {
				res.status(500).json({ error: err.message });
			});
	})
	.get('/:id', (req, res) => {
		console.log('\nGET /api/klasy/:id');
		dbKlasy.getById(req.params.id)
			.then(klasa => {
				if (!klasa || !klasa.length) {
					return res.status(404).json({ error: 'Klasa nie znaleziona' });
				}
				res.json(klasa[0]);
			})
			.catch(err => {
				res.status(500).json({ error: err.message });
			});
	})
	.post('/', (req, res) => {
		console.log('\nPOST /api/klasy');
		const dane = {
			'nazwa': req.body.nazwa,
			'id_szkoly': req.body.id_szkoly,
			'id_wychowawcy': req.body.id_wychowawcy,
			'id_profilu_klasy': req.body.id_profilu_klasy
		};
		dbKlasy.add(dane)
			.then(result => {
				res.status(201).json({ 
					id: result.lastInsertRowid, 
					message: 'Klasa została dodana!',
					...dane
				});
			})
			.catch(err => {
				res.status(500).json({ error: err.message });
			});
	})
	.put('/:id', (req, res) => {
		console.log('\nPUT /api/klasy/:id');
		const dane = {
			'nazwa': req.body.nazwa,
			'id_profilu_klasy': req.body.id_profilu_klasy,
			'id_wychowawcy': req.body.id_wychowawcy
		};
		dbKlasy.update(req.params.id, dane)
			.then(result => {
				res.json({ 
					id: req.params.id,
					message: 'Klasa została zaktualizowana!',
					...dane
				});
			})
			.catch(err => {
				res.status(500).json({ error: err.message });
			});
	})
	.delete('/:id', (req, res) => {
		console.log('\nDELETE /api/klasy/:id');
		dbKlasy.delete(req.params.id)
			.then(result => {
				res.json({ message: 'Klasa została usunięta!' });
			})
			.catch(err => {
				res.status(500).json({ error: err.message });
			});
	});

app.app.use('/api/klasy', routerKlasa);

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
