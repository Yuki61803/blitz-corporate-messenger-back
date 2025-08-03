import { Request, Response } from 'express';
import { User } from '../../../../domain/user';
const { z } = require('zod');

const USER = new User();

const REGISTRATION_CREDENTIALS_SCHEMA = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  password: z.string(),
});

const register = async (req: Request, res: Response) => {
  const PARSE_RESULT = REGISTRATION_CREDENTIALS_SCHEMA.safeParse(req.body);

  if (PARSE_RESULT.success === false) {
    for (let i = 0; i < PARSE_RESULT.error.errors.length; i++) {
        PARSE_RESULT.error.errors[i].id = i;
    }

    res.status(400);
    res.header('Content-Type', 'application/vnd.api+json');
    res.send({
      errors: [PARSE_RESULT.error.errors]
    })
  } else {
    req.body.trustedIps = [req.ip];
    const USER_DATA = await USER.register(req.body);

    res.status(201);
    res.header('Content-Type', 'application/vnd.api+json');
    res.cookie('jwt', USER_DATA[1]);
    res.send({
      data: {
        id: USER_DATA[0].id,
        type: 'users',
        attributes: {
          ...USER_DATA[0],
          id: undefined,
        }
      }
    });
  }
};

export default register;