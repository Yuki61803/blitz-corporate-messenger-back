import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
const fs = require('fs');
import { UserRepository } from '../../../../domain/user_repository';
import { ChatRepository } from '../../../../domain/chat_repository';
import { io } from '../../../../server';
const path = require('path');

const USER = new User();
const USER_REPOSITORY = new UserRepository();
const CHAT_REPOSITORY = new ChatRepository();

const group_image = async (req: Request, res: Response) => {
  const user = await USER.authorize_me(req.cookies?.jwt);


  if (user) {
    const chat: any = await CHAT_REPOSITORY.findById(req.body.chatId);
    const fileName = crypto.randomUUID();
    const fileNameWithExtension = `${fileName}.${(req as any).file.originalname.split('.')[1]}`;

    fs.writeFile(path.resolve(__dirname, '../../public/', fileNameWithExtension), (req as any).file.buffer, 'utf8', (err: any) => {
      if (err) {
        console.error('Error writing file:', err);
        return;
      }
      chat.image = fileNameWithExtension;
      CHAT_REPOSITORY.save(chat);

      for (let userId of chat.members) {
        io.to(userId).emit('chatUpdated', {
          chatId: chat.id,
          initiator: user.id,
        });
      }
    });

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

export default group_image;