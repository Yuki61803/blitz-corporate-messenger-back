import { Request, Response } from 'express';
import { User } from '../../../../domain/user';

const USER = new User();

const message_delete = async (req: Request, res: Response) => {
  const user = await USER.authorize_me(req.cookies?.jwt);

  if (req.body?.messageId && req.body.chatId) {
    const temp = await USER.deleteMessage(req.cookies?.jwt, req.body.chatId, req.body.messageId); 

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
}

export default message_delete;