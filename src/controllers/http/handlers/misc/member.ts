import { Request, Response } from 'express';
import { User } from '../../../../domain/user';

const USER = new User();

const member = async (req: Request, res: Response) => {
  const user = await USER.authorize_me(req.cookies?.jwt);

  if (user) {
    USER.addGroupMember(req.cookies?.jwt, req.body.chatId, req.body.members);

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

export default member;