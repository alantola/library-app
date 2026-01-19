import { useAuth0 } from '@auth0/auth0-react';
import { useState } from 'react';
import MessageModel from '../../../models/MessageModel';

export const PostNewMessage = () => {
    
    // 1. Estado de autenticación (lo usaremos más adelante para obtener el token)
    const { isAuthenticated, getAccessTokenSilently } = useAuth0();

    // 2. Variables de estado para el formulario
    const [title, setTitle] = useState('');
    const [question, setQuestion] = useState('');
    const [displayWarning, setDisplayWarning] = useState(false);
    const [displaySuccess, setDisplaySuccess] = useState(false);

    async function submitNewQuestion() {
        const url = `http://localhost:8081/api/messages/secure/add/message`;

        if (isAuthenticated && title !== '' && question !== '') {
            // 2. Creamos el objeto mensaje
            const messageRequestModel = new MessageModel(title, question);

            try {
                // 3. Lógica específica de Auth0 para obtener el token
                const token = await getAccessTokenSilently();

                const requestOptions = {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`, // Aquí va el token de Auth0
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(messageRequestModel)
                };

                const submitNewQuestionResponse = await fetch(url, requestOptions);

                if (!submitNewQuestionResponse.ok) {
                    throw new Error('Something went wrong!');
                }

                // 4. Limpiar formulario y mostrar éxito
                setTitle('');
                setQuestion('');
                setDisplayWarning(false);
                setDisplaySuccess(true);

            } catch (error) {
                console.log(error);
                setDisplayWarning(true);
                setDisplaySuccess(false);
            }

        } else {
            setDisplayWarning(true);
            setDisplaySuccess(false);
        }
    }

    return (
        <div className='card mt-3'>
            {/* Encabezado de la tarjeta */}
            <div className='card-header'>
                Ask question to Luv 2 Read Admin
            </div>
            
            <div className='card-body'>
                <form method='POST'>
                    {/* Alerta de Peligro (Warning) - Si faltan campos */}
                    {displayWarning && 
                        <div className='alert alert-danger' role='alert'>
                            All fields must be filled out
                        </div>
                    }

                    {/* Alerta de Éxito (Success) - Si se envió bien */}
                    {displaySuccess && 
                        <div className='alert alert-success' role='alert'>
                            Question added successfully
                        </div>
                    }


                    {/* Campo: Título */}
                    <div className='mb-3'>
                        <label className='form-label'>
                            Title
                        </label>
                        <input type='text' className='form-control' id='exampleFormControlInput1' 
                            placeholder='Title' onChange={e => setTitle(e.target.value)} value={title}/>
                    </div>

                    {/* Campo: Pregunta (Text Area) */}
                    <div className='mb-3'>
                        <label className='form-label'>
                            Question
                        </label>
                        <textarea className='form-control' id='exampleFormControlTextarea1' 
                            rows={3} onChange={e => setQuestion(e.target.value)} value={question}>
                        </textarea>
                    </div>

                    {/* Botón de Enviar */}
                    <div>
                        <button type='button' className='btn btn-primary mt-3' onClick={submitNewQuestion}>
                            Submit Question
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}