import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
import { UserRepository } from '../../../../domain/user_repository';
const md5 = require('md5');

const USER = new User();
const USER_REPOSITORY = new UserRepository();

const profile = async (req: Request, res: Response) => {
  const user = await USER.authorize_me(req.cookies?.jwt);

  if (user) {
    user.firstName = req.body.firstName;
    user.lastName = req.body.lastName;
    user.tag = req.body?.tag || '';
    if (req.body?.password) user.password = md5(req.body.password);
    USER_REPOSITORY.save(user);

    res.status(200);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      data: {
        id: user.id,
        type: 'users',
        attributes: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          emailConfirmed: user.email_confirmed,
          password: user.password,
        }
      }
    });
  } else {
    res.status(404);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      errors: [{id: 0, title: 'Токен доступа отсутствует'}]
    });
  }
}

export default profile;