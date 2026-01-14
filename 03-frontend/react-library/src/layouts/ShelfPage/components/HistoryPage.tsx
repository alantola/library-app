import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import HistoryModel from "../../../models/HistoryModel";
import { SpinnerLoading } from "../../Utils/SpinnerLoading";
import { Pagination } from "../../Utils/Pagination"; // Probablemente la usaremos pronto
import { Link } from "react-router-dom";

export const HistoryPage = () => {

    // 1. Adaptación a Auth0
    const { isAuthenticated, getAccessTokenSilently, user, isLoading } = useAuth0();

    // 2. Estados de Carga y Error
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [httpError, setHttpError] = useState(null);

    // 3. Estado para los Datos (Lista de Historial)
    const [histories, setHistories] = useState<HistoryModel[]>([]);

    // 4. Estados para la Paginación
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    // 5. UseEffect (Esqueleto por ahora)
    useEffect(() => {
        const fetchUserHistory = async () => {
           
            if (isLoading) return;

            if (isAuthenticated && user && user.email) {
                // NOTA IMPORTANTE:
                // 1. Usamos user.email de Auth0
                // 2. La paginación en Spring Boot empieza en 0, por eso restamos 1
                // 3. El parámetro es 'email' porque así lo definimos en el Repository (@RequestParam("email"))
                const url = `http://localhost:8081/api/histories/search/findBooksByUserEmail?userEmail=${user.email}&page=${currentPage - 1}&size=5`;

                const requestOptions = {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                };

                const historyResponse = await fetch(url, requestOptions);

                if (!historyResponse.ok) {
                    throw new Error('Something went wrong!');
                }

                const historyResponseJson = await historyResponse.json();
                // Spring Data REST devuelve los datos dentro de "_embedded"
                if (historyResponseJson._embedded && historyResponseJson._embedded.histories) {
                    setHistories(historyResponseJson._embedded.histories);
                    setTotalPages(historyResponseJson.page.totalPages);
                } else {
                    // Si no hay historial, devolvemos array vacío
                    setHistories([]);
                    setTotalPages(0);
                }
            }
            setIsLoadingHistory(false);
        };

        fetchUserHistory().catch((error: any) => {
            setIsLoadingHistory(false);
            setHttpError(error.message);
        })
    }, [isAuthenticated, currentPage,user, isLoading]); // Se ejecuta al autenticarse o cambiar de página

    // 6. Función para cambiar de página
    const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

    // 7. Renderizado condicional (Loading / Error)
    if (isLoadingHistory) {
        return <SpinnerLoading />;
    }

    if (httpError) {
        return (
            <div className='container m-5'>
                <p>{httpError}</p>
            </div>
        );
    }

    // 8. Return vacío por ahora (como en el video)
    return (
        <div className='mt-2'>
            {histories.length > 0 ? (
                <>
                    <h5>Recent History</h5>

                    {histories.map(history => (
                        // 1. DIV CONTENEDOR PRINCIPAL (Usa la Key)
                        <div key={history.id}>
                            
                            {/* 2. LA TARJETA (CARD) */}
                            <div className='card mt-3 shadow p-3 mb-3 bg-body rounded'>
                                
                                {/* 3. LA FILA (ROW) */}
                                <div className='row g-0'>
                                    
                                    {/* 4. COLUMNA IZQUIERDA (IMAGEN) - Ocupa 2 espacios */}
                                    <div className='col-md-2'>
                                        
                                        {/* Imagen Desktop */}
                                        <div className='d-none d-lg-block'>
                                            {history.img ?
                                                <img src={history.img} width='123' height='196' alt='Book' />
                                                :
                                                <img src={require('./../../../Images/BooksImages/book-luv2code-1000.png')}
                                                    width='123' height='196' alt='Default' />
                                            }
                                        </div>
                                        
                                        {/* Imagen Mobile */}
                                        <div className='d-lg-none d-flex justify-content-center align-items-center'>
                                            {history.img ?
                                                <img src={history.img} width='123' height='196' alt='Book' />
                                                :
                                                <img src={require('./../../../Images/BooksImages/book-luv2code-1000.png')}
                                                    width='123' height='196' alt='Default' />
                                            }
                                        </div>
                                    </div>

                                    {/* 5. COLUMNA DERECHA (TEXTO) - Ocupa el resto */}
                                    <div className='col'>
                                        <div className='card-body'>
                                            <h5 className='card-title'> {history.author} </h5>
                                            <h4> {history.title} </h4>
                                            <p className='card-text'> {history.description} </p>
                                            <hr />
                                            <p className='card-text'> Checked out on: {history.checkoutDate}</p>
                                            <p className='card-text'> Returned on: {history.returnedDate}</p>
                                        </div>
                                    </div>
                                    
                                </div> {/* Cierre de row */}
                            </div> {/* Cierre de card */}
                            
                            <hr /> {/* Separador entre libros */}
                        </div> // Cierre del div contenedor principal
                    ))}
                </>
            ) : (
                <>
                    <h3 className='mt-3'>Currently no history: </h3>
                    <Link className='btn btn-primary' to={'/search'}>
                        Search for new book
                    </Link>
                </>
            )}
            
            {/* PAGINACIÓN (Fuera del historial, al final de la página) */}
            {totalPages > 1 && <Pagination currentPage={currentPage} totalPages={totalPages} paginate={paginate} />}
        </div>
    );
}