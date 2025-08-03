import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
import { UserRepository } from '../../../../domain/user_repository';

const USER_REPOSITORY = new UserRepository();

const user = async (req: Request, res: Response) => {
  let user;
  try {
    user = await USER_REPOSITORY.findByField('email', req.query.email as string);
  } catch (e) {
    console.log(e);
  }

  if (user) {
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
          avatar: user.avatar,
        },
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

export default user;