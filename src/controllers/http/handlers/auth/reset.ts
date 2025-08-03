import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
import { UserRepository } from '../../../../domain/user_repository';
import { z } from 'zod';

const USER = new User();

const reset = async (req: Request, res: Response) => {
  const PARSE_RESULT = z.string().email().safeParse(req.body.email);

  if (req.body?.email?.length > 0 && PARSE_RESULT.success === true) {
    let user;
    try {
      user = await USER.resetPassword(req.body.email);
    } catch (e) {
      res.status(404);
      res.header('Content-Type', 'application/vnd.api+json');
      res.send({
        errors: [{id: 0, status: '1', title: 'Почта отсутствует'}]
      });
    }
    

    if (user) {
      res.status(200);
      res.header('Content-Type', 'application/vnd.api+json');
      res.send({
        meta: {sended: true}
      });
    }
  } else {
    res.status(400);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      errors: [{id: 0, status: '2', title: 'Неверный формат почты'}]
    });
  }
}

export default reset;