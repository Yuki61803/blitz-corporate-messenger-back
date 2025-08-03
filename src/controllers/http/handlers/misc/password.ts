import { Request, Response } from 'express';
import { User } from '../../../../domain/user';

const USER = new User();

const password = async (req: Request, res: Response) => {
  if (req.body?.resetId?.length > 0 && req.body?.password?.length > 0) {
    const user = await USER.changePassword(req.body.resetId, req.body.password);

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
            emailConfirmed: user.email_confirmed,
            password: user.password,
            avatar: user.avatar,
          },
        },
      });
    }
  } else {
    res.status(404);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      errors: [{id: 0, title: 'ID недействительно'}]
    });
  }
};

export default password;