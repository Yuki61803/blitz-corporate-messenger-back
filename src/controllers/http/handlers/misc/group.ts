import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
const fs = require('fs');
import { UserRepository } from '../../../../domain/user_repository';
const path = require('path');

const USER = new User();
const USER_REPOSITORY = new UserRepository();

const group = async (req: Request, res: Response) => {
  const user = await USER.authorize_me(req.cookies?.jwt);

  if (user) {
    USER.createGroup(req.cookies.jwt, req.body.memberIds, req.body.title);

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

export default group;