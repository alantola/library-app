import { useAuth0 } from '@auth0/auth0-react'; // <--- Adaptado para Auth0
import { useEffect, useState } from 'react';
import MessageModel from '../../../models/MessageModel';
import { SpinnerLoading } from '../../Utils/SpinnerLoading';
import { Pagination } from '../../Utils/Pagination';

export const Messages = () => {

    // 1. Estado de Auth0 (En lugar de authState)
    const { isAuthenticated, getAccessTokenSilently,user } = useAuth0();

    // 2. Estados de carga y error
    const [isLoadingMessages, setIsLoadingMessages] = useState(true);
    const [httpError, setHttpError] = useState(null);

    // 3. Estado para los mensajes (Array de MessageModel)
    const [messages, setMessages] = useState<MessageModel[]>([]);

    // 4. Estados de Paginación
    const [messagesPerPage] = useState(5);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    // 5. useEffect Skeleton
    useEffect(() => {
        const fetchUserMessages = async () => {
            
           if (isAuthenticated && user?.email) {
                // 1. Construimos la URL usando el email del usuario de Auth0
                const url = `http://localhost:8081/api/messages/search/findByUserEmailContaining?userEmail=${user.email}&page=${currentPage - 1}&size=${messagesPerPage}`;

                // 2. Obtenemos el token de seguridad
                const token = await getAccessTokenSilently();

                const requestOptions = {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                };

                // 3. Hacemos la petición (Fetch)
                const messagesResponse = await fetch(url, requestOptions);

                if (!messagesResponse.ok) {
                    throw new Error('Something went wrong!');
                }

                const messagesResponseJson = await messagesResponse.json();

                // 4. Guardamos los datos en el estado
                setMessages(messagesResponseJson._embedded.messages);
                setTotalPages(messagesResponseJson.page.totalPages);
            }
            // Apagamos el spinner de carga tanto si hubo datos como si no
            setIsLoadingMessages(false);
        }

        fetchUserMessages().catch((error: any) => {
            setIsLoadingMessages(false);
            setHttpError(error.message);
        })
        
        window.scrollTo(0, 0);

    }, [isAuthenticated, currentPage]); // <--- Dependencias actualizadas para Auth0

    // 6. Renderizado condicional (Loading / Error)
    if (isLoadingMessages) {
        return (
            <SpinnerLoading />
        );
    }

    if (httpError) {
        return (
            <div className='container m-5'>
                <p>{httpError}</p>
            </div>
        );
    }

    // 7. Función de paginación
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    return (
       <div className='mt-2'>
            {messages.length > 0 ? 
                <>
                    <h5>Current Q/A:</h5>
                    {messages.map(message => (
                        <div key={message.id}>
                            <div className='card mt-2 shadow p-3 bg-body rounded'>
                                <h5>Case #{message.id}: {message.title}</h5>
                                <h6>{message.userEmail}</h6>
                                <p>{message.question}</p>
                                <hr/>
                                <div>
                                    <h5>Response:</h5>
                                    {/* Lógica condicional: ¿Hay respuesta y email de admin? */}
                                    {message.response && message.adminEmail ? 
                                        <>
                                            <h6>{message.adminEmail} (Admin)</h6>
                                            <p>{message.response}</p>
                                        </>
                                        :
                                        <p><i>Pending response from administration. Please be patient.</i></p>
                                    }
                                </div>
                            </div>
                        </div>
                    ))}
                </>
                :
                <h5>All questions you submit will be shown here</h5>
            }

            {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} paginate={paginate}/>}
        </div>
    );
}