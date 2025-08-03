import { Request, Response } from 'express';
import { User } from '../../../../domain/user';

const USER = new User();

const auth = async (req: Request, res: Response) => {
  if (req.body.email && !req.body.authCode) {
    const auth = await USER.authorize(req.body, req);

    if (typeof auth[0] === 'boolean' && auth[0] === true) {
      res.status(200);
      res.header('Content-Type', 'application/vnd.api+json');
      res.send({
        meta: {
          sended: true,
        },
      });
    } else if (typeof auth[0] === 'object') {
      res.status(200);
      res.header('Content-Type', 'application/vnd.api+json');
      res.cookie('jwt', auth[1], {
        maxAge: Date.now() + 1000 * 60 * 24 * 30,
      });
      res.send({
        data: {
          id: auth[0].id,
          type: 'users',
          attributes: {
            first_name: auth[0].firstName,
            last_name: auth[0].lastName,
            email: auth[0].email,
          }
        }
      });
    } else {
      res.status(404);
      res.header('Content-Type', 'application/vnd.api+json');
      res.send({
        errors: [{id: 0, title: 'Указанная почта не зарегистрирована.'}]
      });
    }    
  }
  if (req.body.email && req.body.authCode) {
    const USER_DATA = await USER.authorize(req.body, req);

    if (typeof USER_DATA !== 'boolean') {
      res.status(200);
      res.header('Content-Type', 'application/vnd.api+json');
      res.cookie('jwt', USER_DATA[1], {
        maxAge: Date.now() + 1000 * 60 * 24 * 30,
      });
      res.send({
        data: {
          id: USER_DATA[0].id,
          type: 'users',
          attributes: {
            first_name: USER_DATA[0].firstName,
            last_name: USER_DATA[0].lastName,
            email: USER_DATA[0].email,
          }
        }
      });
    } else {
      res.status(404);
      res.header('Content-Type', 'application/vnd.api+json');
      res.send({
        errors: [{id: 0, title: 'Неверный код.'}]
      });
    }
  }
}

export default auth;